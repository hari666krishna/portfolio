import { connectMongo } from './index.ts';
import { getNextSequence, stripMongoFields, UserModel } from './schema.ts';

const OWNER_ADMIN_EMAIL = 'harikrishnasanneboina666@gmail.com';

function isConfiguredAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === OWNER_ADMIN_EMAIL) return true;

  const extra = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return extra.includes(normalized);
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = '',
  photoUrl = ''
) {
  try {
    await connectMongo();

    const safeUid = String(uid).trim();
    const safeEmail = String(email).trim();
    const safeDisplayName = String(displayName || '').trim();
    const safePhotoUrl = String(photoUrl || '').trim();

    const existing = await UserModel.findOne({ uid: safeUid }).lean();

    let resolvedRole = existing?.role ?? 'viewer';

    if (isConfiguredAdminEmail(safeEmail)) {
      resolvedRole = 'admin';
    } else if (!existing) {
      // If no admin exists yet in the database, promote the first authenticated user
      const adminCount = await UserModel.countDocuments({ role: 'admin' });
      if (adminCount === 0) {
        resolvedRole = 'admin';
      }
    }

    if (existing) {
      const updated = await UserModel.findOneAndUpdate(
        { uid: safeUid },
        {
          $set: {
            email: safeEmail,
            displayName: safeDisplayName,
            photoUrl: safePhotoUrl,
            role: resolvedRole,
            updatedAt: new Date(),
          },
        },
        { new: true }
      ).lean();

      return stripMongoFields(updated as unknown as Record<string, unknown>) as unknown as {
        id: number;
        uid: string;
        email: string;
        displayName: string;
        photoUrl: string;
        role: string;
        createdAt: Date;
        updatedAt: Date;
      };
    }

    const nextId = await getNextSequence('users');
    const now = new Date();
    const created = await UserModel.create({
      id: nextId,
      uid: safeUid,
      email: safeEmail,
      displayName: safeDisplayName,
      photoUrl: safePhotoUrl,
      role: resolvedRole,
      createdAt: now,
      updatedAt: now,
    });

    return stripMongoFields(created.toObject() as unknown as Record<string, unknown>) as unknown as {
      id: number;
      uid: string;
      email: string;
      displayName: string;
      photoUrl: string;
      role: string;
      createdAt: Date;
      updatedAt: Date;
    };
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}
