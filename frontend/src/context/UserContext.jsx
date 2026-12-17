import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';

export const UserContext = createContext(null);

export function UserContextProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refetchUser = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/refetch');
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refetchUser();
  }, [refetchUser]);

  const logout = useCallback(async () => {
    try {
      await api.get('/api/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <UserContext.Provider
      value={{ user, setUser, authLoading, refetchUser, logout }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside UserContextProvider');
  }
  return ctx;
}
