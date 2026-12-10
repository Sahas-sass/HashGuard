// Sign-in state for the partner portal, backed by the HashGuard API.
// The session is an httpOnly cookie set by the API; this module only keeps
// the signed-in person's profile in memory.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api, ApiError, setSignedOutHandler } from './api';

export type Permission =
  | 'analytics.view'
  | 'analytics.export'
  | 'threats.view'
  | 'reports.view'
  | 'reports.update'
  | 'campaigns.manage'
  | 'resources.view'
  | 'org.edit'
  | 'team.view'
  | 'team.manage'
  | 'audit.view'
  | 'settings.manage';

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  roleLabel: string;
  language: string;
  organization: { id: string; name: string };
  permissions: Permission[];
};

type AuthState = {
  /** undefined while the first check is still running. */
  user: User | null | undefined;
  signIn: (email: string, password: string, keepSignedIn: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  /** Uses a profile the API returned after signing someone in (invites). */
  adopt: (user: User) => void;
  can: (permission: Permission) => boolean;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    setSignedOutHandler(() => setUser(null));
    api<User>('/auth/me')
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  const signIn = useCallback(async (email: string, password: string, keepSignedIn: boolean) => {
    setUser(await api<User>('/auth/login', { method: 'POST', body: { email, password, keepSignedIn } }));
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
    }
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, signIn, signOut, adopt: setUser, can: (p) => !!user?.permissions.includes(p) }),
    [user, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** The signed-in person. Only for pages behind <RequireAuth>. */
export function useUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error('useUser needs a signed-in user');
  return user;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}
