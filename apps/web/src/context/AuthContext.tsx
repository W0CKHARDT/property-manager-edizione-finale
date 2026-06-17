'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Role = 'ADMIN' | 'MANAGER' | 'VIEWER';

interface AuthUser {
  userId: string;
  accountId: string;
  role: Role;
  email?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  role: Role | null;
  isAdmin: boolean;
  isManager: boolean;
  can: (action: 'write' | 'admin') => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  isAdmin: false,
  isManager: false,
  can: () => false,
  logout: () => {},
});

function parseJwt(token: string): AuthUser | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      userId: payload.userId,
      accountId: payload.accountId,
      role: payload.role,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) setUser(parseJwt(token));

    // Aggiorna se il token cambia (es. dopo login)
    const handler = () => {
      const t = localStorage.getItem('accessToken');
      setUser(t ? parseJwt(t) : null);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const logout = () => {
    localStorage.removeItem('accessToken');
    setUser(null);
    window.location.href = '/login';
  };

  const role = user?.role ?? null;
  const isAdmin = role === 'ADMIN';
  const isManager = role === 'ADMIN' || role === 'MANAGER';

  const can = (action: 'write' | 'admin') => {
    if (action === 'admin') return isAdmin;
    if (action === 'write') return isManager;
    return false;
  };

  return (
    <AuthContext.Provider value={{ user, role, isAdmin, isManager, can, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
