import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import type { ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { Auth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readLocalProjectId(): string | undefined {
  try {
    const configPath = path.resolve(__dirname, '../../firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return undefined;
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: string;
    };
    return parsed.projectId?.trim() || undefined;
  } catch {
    return undefined;
  }
}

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
          readLocalProjectId() ||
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
