import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AdminAuthUser,
  enterDemoPreviewSession,
  loginAdmin,
  logoutAdmin,
  subscribeAuthState
} from '../services/authService';
import { isFirebaseConfigured } from '../firebase/client';

interface AuthContextValue {
  user: AdminAuthUser | null;
  loading: boolean;
  isAuthorizedAdmin: boolean;
  isFirebaseConfigured: boolean;
  login: (email: string, password: string) => Promise<void>;
  enterDemoMode: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminAuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeAuthState((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const isAuthorizedAdmin = !loading && Boolean(user && user.isAdmin);

  const login = async (email: string, password: string) => {
    const loggedIn = await loginAdmin(email, password);
    setUser(loggedIn);
  };

  const enterDemoMode = () => {
    const demo = enterDemoPreviewSession();
    setUser(demo);
  };

  const logout = async () => {
    await logoutAdmin();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthorizedAdmin, isFirebaseConfigured, login, enterDemoMode, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
