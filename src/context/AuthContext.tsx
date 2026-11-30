import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

export interface AuthenticatedDbUser {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: 'admin' | 'viewer' | string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  dbUser: AuthenticatedDbUser | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<AuthenticatedDbUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserProfile = useCallback(async (user: User) => {
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to verify session.');
      }
      const data = await res.json();
      setDbUser(data.user);
      setAuthError(null);
    } catch (err) {
      setDbUser(null);
      setAuthError(err instanceof Error ? err.message : 'Unable to verify account.');
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setFirebaseUser(null);
      setDbUser(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncUserProfile(user);
      } else {
        setDbUser(null);
        setAuthError(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [syncUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    if (!auth) {
      setAuthError(
        'Firebase Authentication is not configured. Add your VITE_FIREBASE_* environment variables in Vercel Project Settings and redeploy.'
      );
      return;
    }
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      if (result.user) {
        await syncUserProfile(result.user);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sign-in was cancelled or failed.';
      setAuthError(message);
    }
  }, [syncUserProfile]);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setDbUser(null);
    setAuthError(null);
  }, []);

  const getToken = useCallback(async () => {
    if (!auth?.currentUser) {
      throw new Error('Not authenticated.');
    }
    return auth.currentUser.getIdToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        isAdmin: dbUser?.role === 'admin',
        loading,
        authError,
        signInWithGoogle,
        logout,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
