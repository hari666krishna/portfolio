import { cert, getApps, initializeApp } from 'firebase-admin/app';
import type { ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { Auth } from 'firebase-admin/auth';

function initAdminAuth(): Auth | null {
  try {
    if (!getApps().length) {
      const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
      if (serviceAccountRaw) {
        const serviceAccount = JSON.parse(serviceAccountRaw) as ServiceAccount;
        initializeApp({
          credential: cert(serviceAccount),
          projectId:
            serviceAccount.projectId ||
            process.env.FIREBASE_PROJECT_ID ||
            process.env.VITE_FIREBASE_PROJECT_ID,
        });
      } else {
        const projectId =
          process.env.FIREBASE_PROJECT_ID?.trim() ||
          process.env.VITE_FIREBASE_PROJECT_ID?.trim();

        if (!projectId) {
          return null;
        }
        initializeApp({ projectId });
      }
    }
    return getAuth();
  } catch (error) {
    console.error('Firebase Admin initialization warning:', error);
    return null;
  }
}

export const adminAuth: Auth | null = initAdminAuth();
