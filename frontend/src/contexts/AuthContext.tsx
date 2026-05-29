import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User } from '../types';
import { login as apiLogin, getLoginProfiles } from '../api/auth.api';

interface AuthContextValue {
  user: User | null;
  profiles: User[];
  loadingProfiles: boolean;
  fetchProfiles: () => Promise<void>;
  login: (userId: number) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]                     = useState<User | null>(() => {
    const stored = localStorage.getItem('tm_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [profiles, setProfiles]             = useState<User[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);

  const fetchProfiles = useCallback(async () => {
    setLoadingProfiles(true);
    try {
      const data = await getLoginProfiles();
      setProfiles(data);
    } finally {
      setLoadingProfiles(false);
    }
  }, []);

  const login = useCallback(async (userId: number) => {
    const u = await apiLogin(userId);
    setUser(u);
    localStorage.setItem('tm_user', JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('tm_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, profiles, loadingProfiles, fetchProfiles, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
