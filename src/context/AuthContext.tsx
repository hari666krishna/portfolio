import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type AdminAuthMode = 'env_passcode' | 'setup_required' | 'password_login';

export interface AuthenticatedAdminUser {
  email: string;
  role: 'admin';
  mode: 'env_passcode' | 'password_login';
}

interface AuthContextValue {
  authMode: AdminAuthMode;
  defaultAdminEmail: string;
  adminUser: AuthenticatedAdminUser | null;
  isAdmin: boolean;
  loading: boolean;
  submitting: boolean;
  authError: string | null;
  setupAdmin: (email: string, password: string) => Promise<void>;
  loginAdmin: (password: string, email?: string) => Promise<void>;
  logout: () => void;
  getToken: () => Promise<string>;
  clearAuthError: () => void;
  refreshAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authMode, setAuthMode] = useState<AdminAuthMode>('password_login');
  const [defaultAdminEmail, setDefaultAdminEmail] = useState('harikrishnasanneboina666@gmail.com');
  const [adminUser, setAdminUser] = useState<AuthenticatedAdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Session Bearer token is kept strictly in React memory (never persisted in localStorage/sessionStorage)
  const tokenRef = useRef<string | null>(null);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to check administrator status.');
      }
      setAuthMode(data.mode || 'password_login');
      if (data.defaultAdminEmail) {
        setDefaultAdminEmail(data.defaultAdminEmail);
      }
      setAuthError(null);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to connect to authentication service.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  const setupAdmin = useCallback(async (email: string, password: string) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to set up administrator password.');
      }
      tokenRef.current = data.token;
      setAdminUser(data.user);
      setAuthMode('password_login');
      if (data.user?.email) {
        setDefaultAdminEmail(data.user.email);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to complete setup.');
    } finally {
      setSubmitting(false);
    }
  }, []);

  const loginAdmin = useCallback(async (password: string, email?: string) => {
    setSubmitting(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Sign-in failed. Please verify your credentials.');
      }
      tokenRef.current = data.token;
      setAdminUser(data.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }, []);

  const logout = useCallback(() => {
    tokenRef.current = null;
    setAdminUser(null);
    setAuthError(null);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const getToken = useCallback(async () => {
    if (!tokenRef.current) {
      throw new Error('Your administrator session has expired. Please sign in again.');
    }
    return tokenRef.current;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        authMode,
        defaultAdminEmail,
        adminUser,
        isAdmin: adminUser?.role === 'admin',
        loading,
        submitting,
        authError,
        setupAdmin,
        loginAdmin,
        logout,
        getToken,
        clearAuthError,
        refreshAuthStatus,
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
