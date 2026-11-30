import crypto from 'crypto';
import { connectMongo } from './index.ts';
import { AdminAuthModel } from './schema.ts';

export type AdminAuthMode = 'env_passcode' | 'setup_required' | 'password_login';

export interface AdminUserPayload {
  email: string;
  role: 'admin';
  mode: 'env_passcode' | 'password_login';
}

interface TokenClaims {
  email: string;
  role: 'admin';
  mode: 'env_passcode' | 'password_login';
  iat: number;
  exp: number;
}

const DEFAULT_ADMIN_EMAIL = 'harikrishnasanneboina666@gmail.com';
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32);

function stripWrappingQuotes(raw: string | undefined): string {
  const value = (raw || '').trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1).trim();
  }
  return value;
}

export function getConfiguredPasscode(): string {
  return stripWrappingQuotes(process.env.ADMIN_PASSCODE);
}

export function getDefaultAdminEmail(): string {
  const configured = stripWrappingQuotes(process.env.ADMIN_EMAIL).toLowerCase();
  return configured || DEFAULT_ADMIN_EMAIL;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

async function resolveTokenSigningKey(): Promise<Buffer> {
  const explicitSessionSecret = stripWrappingQuotes(process.env.SESSION_SECRET);
  if (explicitSessionSecret.length >= 16) {
    return crypto.createHash('sha256').update(explicitSessionSecret).digest();
  }

  const passcode = getConfiguredPasscode();
  if (passcode) {
    return crypto
      .createHmac('sha256', 'midnight-editorial-passcode-token-v1')
      .update(passcode)
      .digest();
  }

  try {
    await connectMongo();
    const record = await AdminAuthModel.findOne({ id: 1 }).lean();
    if (record?.tokenSecret) {
      return crypto.createHash('sha256').update(record.tokenSecret).digest();
    }
  } catch {
    // Fall back to ephemeral in-memory key if DB is unreachable
  }

  return EPHEMERAL_FALLBACK_KEY;
}

export async function issueAdminToken(user: AdminUserPayload): Promise<string> {
  const key = await resolveTokenSigningKey();
  const now = Math.floor(Date.now() / 1000);
  const claims: TokenClaims = {
    email: user.email,
    role: 'admin',
    mode: user.mode,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sigB64 = crypto.createHmac('sha256', key).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

export async function verifyAdminToken(token: string): Promise<AdminUserPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const key = await resolveTokenSigningKey();
  const expectedSig = crypto.createHmac('sha256', key).update(payloadB64).digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const claims = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as Partial<TokenClaims>;
    if (
      claims.role !== 'admin' ||
      typeof claims.email !== 'string' ||
      !claims.email ||
      typeof claims.exp !== 'number'
    ) {
      return null;
    }
    const now = Math.floor(Date.now() / 1000);
    if (claims.exp <= now) return null;

    return {
      email: claims.email,
      role: 'admin',
      mode: claims.mode === 'env_passcode' ? 'env_passcode' : 'password_login',
    };
  } catch {
    return null;
  }
}

export async function getAdminAuthStatus(): Promise<{
  mode: AdminAuthMode;
  defaultAdminEmail: string;
}> {
  const defaultAdminEmail = getDefaultAdminEmail();

  if (getConfiguredPasscode()) {
    return { mode: 'env_passcode', defaultAdminEmail };
  }

  await connectMongo();
  const existing = await AdminAuthModel.findOne({ id: 1 }).select({ email: 1 }).lean();
  if (!existing) {
    return { mode: 'setup_required', defaultAdminEmail };
  }

  return { mode: 'password_login', defaultAdminEmail: existing.email || defaultAdminEmail };
}

export async function claimInitialAdmin(
  email: string,
  password: string
): Promise<{ token: string; user: AdminUserPayload }> {
  if (getConfiguredPasscode()) {
    const err = new Error(
      'Administrator access is managed by the ADMIN_PASSCODE environment secret. Sign in with your passcode instead.'
    ) as Error & { status?: number };
    err.status = 409;
    throw err;
  }

  await connectMongo();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);
  const tokenSecret = crypto.randomBytes(32).toString('hex');
  const now = new Date();

  try {
    await AdminAuthModel.create({
      id: 1,
      email: normalizedEmail,
      passwordHash,
      tokenSecret,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    const code = (error as { code?: number })?.code;
    if (code === 11000) {
      const err = new Error(
        'Administrator account has already been claimed. Please sign in with your password.'
      ) as Error & { status?: number };
      err.status = 409;
      throw err;
    }
    throw error;
  }

  const user: AdminUserPayload = {
    email: normalizedEmail,
    role: 'admin',
    mode: 'password_login',
  };
  const token = await issueAdminToken(user);
  return { token, user };
}

export async function verifyAdminLogin(input: {
  email?: string;
  password: string;
}): Promise<{ token: string; user: AdminUserPayload }> {
  const configuredPasscode = getConfiguredPasscode();

  // Configured ADMIN_PASSCODE server secret always overrides any claimed fallback hash
  if (configuredPasscode) {
    if (!timingSafeStringEqual(input.password, configuredPasscode)) {
      const err = new Error('Invalid administrator passcode.') as Error & { status?: number };
      err.status = 401;
      throw err;
    }
    const user: AdminUserPayload = {
      email: getDefaultAdminEmail(),
      role: 'admin',
      mode: 'env_passcode',
    };
    const token = await issueAdminToken(user);
    return { token, user };
  }

  await connectMongo();
  const existing = await AdminAuthModel.findOne({ id: 1 }).lean();
  if (!existing) {
    const err = new Error(
      'Administrator password has not been set up yet. Complete the first-time setup form first.'
    ) as Error & { status?: number };
    err.status = 409;
    throw err;
  }

  const submittedEmail = (input.email || '').trim().toLowerCase();
  const emailMatches =
    !submittedEmail || timingSafeStringEqual(submittedEmail, existing.email.toLowerCase());
  const passwordMatches = verifyPasswordHash(input.password, existing.passwordHash);

  if (!emailMatches || !passwordMatches) {
    const err = new Error('Invalid administrator email or password.') as Error & { status?: number };
    err.status = 401;
    throw err;
  }

  const user: AdminUserPayload = {
    email: existing.email,
    role: 'admin',
    mode: 'password_login',
  };
  const token = await issueAdminToken(user);
  return { token, user };
}
