import mongoose from 'mongoose';

// Enforce strict query filter sanitization to prevent NoSQL operator injection
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

interface EmbeddedMongoInstance {
  getUri: (dbName?: string) => string;
  stop: () => Promise<boolean>;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  embeddedServer: EmbeddedMongoInstance | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongooseCache ?? {
  conn: null,
  promise: null,
  embeddedServer: null,
};
global._mongooseCache = cached;

const DEFAULT_DB_NAME = 'midnight_editorial';

function stripEnvQuotes(raw: string | undefined, keyPrefix: string): string {
  let value = (raw || '').trim();
  // Strip accidental "KEY=value" paste into Secrets UI
  if (value.startsWith(`${keyPrefix}=`)) {
    value = value.slice(keyPrefix.length + 1).trim();
  }
  // Strip accidental surrounding quotes ("..." or '...')
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

function normalizeMongoUri(rawUri: string): string {
  const schemeMatch = rawUri.match(/^(mongodb(?:\+srv)?:\/\/)(.+)$/i);
  if (!schemeMatch) return rawUri;

  const scheme = schemeMatch[1];
  const rest = schemeMatch[2];
  const slashIdx = rest.indexOf('/');
  const authority = slashIdx >= 0 ? rest.slice(0, slashIdx) : rest;
  const pathAndQuery = slashIdx >= 0 ? rest.slice(slashIdx) : '';

  const lastAtIdx = authority.lastIndexOf('@');
  if (lastAtIdx < 0) return rawUri;

  const userInfo = authority.slice(0, lastAtIdx);
  const hostPart = authority.slice(lastAtIdx + 1);
  const colonIdx = userInfo.indexOf(':');
  if (colonIdx < 0) return rawUri;

  const rawUser = userInfo.slice(0, colonIdx);
  const rawPass = userInfo.slice(colonIdx + 1);

  const safeEncode = (segment: string) => {
    try {
      return encodeURIComponent(decodeURIComponent(segment));
    } catch {
      return encodeURIComponent(segment);
    }
  };

  return `${scheme}${safeEncode(rawUser)}:${safeEncode(rawPass)}@${hostPart}${pathAndQuery}`;
}

async function connectWithFallback(): Promise<typeof mongoose> {
  const rawConfiguredUri = stripEnvQuotes(process.env.MONGODB_URI, 'MONGODB_URI');
  const rawDbName = stripEnvQuotes(process.env.MONGODB_DB_NAME, 'MONGODB_DB_NAME');
  const dbName = rawDbName.replace(/[^a-zA-Z0-9_-]/g, '') || DEFAULT_DB_NAME;

  // 1. Explicit MONGODB_URI (MongoDB Atlas or custom MongoDB server)
  if (rawConfiguredUri) {
    if (
      rawConfiguredUri.includes('<db_password>') ||
      rawConfiguredUri.includes('<password>')
    ) {
      throw new Error(
        'MONGODB_URI_PLACEHOLDER: Replace <db_password> in MONGODB_URI with your actual MongoDB Atlas user password.'
      );
    }

    if (!/^mongodb(\+srv)?:\/\//i.test(rawConfiguredUri)) {
      throw new Error(
        'MONGODB_URI_SCHEME: MONGODB_URI must start with mongodb:// or mongodb+srv://'
      );
    }

    const isLocalConfiguredUri = /^mongodb:\/\/(?:[^@/]+@)?(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|\?|$)/i.test(
      rawConfiguredUri
    );
    const normalizedUri = normalizeMongoUri(rawConfiguredUri);

    if (isLocalConfiguredUri) {
      try {
        return await mongoose.connect(normalizedUri, {
          dbName,
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 2000,
        });
      } catch {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.disconnect().catch(() => {});
        }
        // Fall through to embedded MongoDB when a local URI is used inside a cloud preview container
      }
    } else {
      return mongoose.connect(normalizedUri, {
        dbName,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      });
    }
  }

  if (process.env.VERCEL) {
    throw new Error(
      'MONGODB_URI_MISSING_VERCEL: Set MONGODB_URI and MONGODB_DB_NAME in Vercel Project Settings → Environment Variables, then redeploy.'
    );
  }

  // 2. Try local MongoDB server (mongodb://127.0.0.1:27017) with a quick timeout
  const localUri = `mongodb://127.0.0.1:27017/${dbName}`;
  try {
    return await mongoose.connect(localUri, {
      dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 1500,
    });
  } catch {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect().catch(() => {});
    }
  }

  // 3. Fallback to an embedded MongoDB instance for zero-config preview / local development
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  if (!cached.embeddedServer) {
    cached.embeddedServer = await MongoMemoryServer.create({
      instance: { dbName },
    });

    const cleanup = () => {
      if (cached.embeddedServer) {
        const srv = cached.embeddedServer;
        cached.embeddedServer = null;
        void srv.stop().catch(() => {});
      }
    };
    process.once('SIGINT', cleanup);
    process.once('SIGTERM', cleanup);
  }

  const embeddedUri = cached.embeddedServer.getUri(dbName);
  console.log(
    `Connected to embedded MongoDB (${dbName}). Set MONGODB_URI in .env or Settings → Secrets for external persistent storage.`
  );

  return mongoose.connect(embeddedUri, {
    dbName,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });
}

export async function connectMongo(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = connectWithFallback()
      .then((mongooseInstance) => {
        cached.conn = mongooseInstance;
        return mongooseInstance;
      })
      .catch((error) => {
        cached.promise = null;
        cached.conn = null;
        throw error;
      });
  }

  return cached.promise;
}

export default mongoose;
