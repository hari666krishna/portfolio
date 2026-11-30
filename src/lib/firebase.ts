import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseOptions } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import type { Auth } from 'firebase/auth';

// Load AI Studio's firebase-applet-config.json when present without failing Vite builds
// when the file is excluded from Git / Vercel deployments.
const localConfigModules = import.meta.glob('../../firebase-applet-config.json', {
  eager: true,
  import: 'default',
}) as Record<string, Partial<FirebaseOptions>>;

const fileConfig = Object.values(localConfigModules)[0];

const envConfig: Partial<FirebaseOptions> = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const resolvedConfig: Partial<FirebaseOptions> = fileConfig?.apiKey
  ? fileConfig
  : envConfig;

export const isFirebaseConfigured = Boolean(
  resolvedConfig.apiKey && resolvedConfig.projectId
);

let authInstance: Auth | null = null;

if (isFirebaseConfigured) {
  const app =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp(resolvedConfig as FirebaseOptions);
  authInstance = getAuth(app);
}

export const auth: Auth | null = authInstance;
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
