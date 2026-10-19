/**
 * AuthContext — CFL 404 Mobile
 * El ingreso usa POST /api/mobile/auth/dev-login y solo sigue si el mail es de un alumno.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  apiRequest,
  clearStoredToken,
  readStoredToken,
  setApiToken,
  writeStoredToken,
} from '@/lib/api';
import type { CourseItem, UserDetail } from '@/constants/mocks';

export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  nombre: string;
  email: string;
  dni: string | null;
  legajo?: string;
  role: string;
  roleId: number;
  statusId: number;
  status: string;
  emailVerified: boolean;
  profilePhotoUrl: string | null;
  acceptedTerms?: boolean;
  type: string;
  detail: UserDetail | null;
  attendanceToken: string | null;
  courses: CourseItem[];
}

interface AuthResponse {
  token?: string;
  user: Omit<SessionUser, 'nombre' | 'courses' | 'attendanceToken'> & {
    courses?: CourseItem[];
    attendanceToken?: string | null;
  };
}

interface AuthState {
  user: SessionUser | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (options?: { remember?: boolean; credential?: string; acceptedTerms?: boolean }) => Promise<void>;
  loginWithPassword: (dni: string, password: string, options?: { remember?: boolean }) => Promise<void>;
  loginDev: (options?: { remember?: boolean }) => Promise<void>;
  refreshCourses: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  isAuthenticated: false,
  isReady: false,
  login: async () => {},
  loginWithPassword: async () => {},
  loginDev: async () => {},
  refreshCourses: async () => {},
  logout: async () => {},
});

function toSessionUser(user: AuthResponse['user']): SessionUser {
  return {
    ...user,
    nombre: [user.firstName, user.lastName].filter(Boolean).join(' '),
    detail: user.detail ?? null,
    attendanceToken: user.attendanceToken ?? null,
    courses: user.courses ?? [],
  };
}

async function loadStudentSession(token: string, profile: AuthResponse['user']) {
  setApiToken(token);
  const [courses, credential] = await Promise.all([
    apiRequest<{ courses: CourseItem[] }>('/api/mobile/courses', { token }),
    apiRequest<{ attendanceToken: string | null }>('/api/mobile/credential', { token }),
  ]);
  return toSessionUser({
    ...profile,
    courses: courses.courses ?? [],
    attendanceToken: credential.attendanceToken ?? null,
  });
}

const DEV_ALUMNO_EMAIL = 'alumno.test@cfl404.edu.ar';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const applySession = useCallback(async (nextToken: string, nextUser: SessionUser, remember: boolean) => {
    setToken(nextToken);
    setApiToken(nextToken);
    setUser(nextUser);
    if (remember) {
      await writeStoredToken(nextToken);
    } else {
      await clearStoredToken();
    }
  }, []);

  const logout = useCallback(async () => {
    const current = token;
    setUser(null);
    setToken(null);
    setApiToken(null);
    await clearStoredToken();
    if (!current) return;
    try {
      await apiRequest('/api/mobile/auth/logout', { method: 'POST', token: current });
    } catch {
      // La sesión local ya se cerró.
    }
  }, [token]);

  const login = useCallback(async ({ remember = true, credential, acceptedTerms }: { remember?: boolean; credential?: string; acceptedTerms?: boolean } = {}) => {
    const data = await apiRequest<AuthResponse>('/api/mobile/auth/google', {
      method: 'POST',
      body: { credential, acceptedTerms },
    });
    if (!data.token || !data.user) {
      throw new Error('El servidor no devolvió una sesión');
    }
    const session = await loadStudentSession(data.token, data.user);
    await applySession(data.token, session, remember);
  }, [applySession]);

  const loginDev = useCallback(async ({ remember = true }: { remember?: boolean } = {}) => {
    const data = await apiRequest<AuthResponse>('/api/mobile/auth/dev-login', {
      method: 'POST',
      body: { email: DEV_ALUMNO_EMAIL },
    });
    if (!data.token || !data.user) {
      throw new Error('El servidor no devolvió una sesión');
    }
    const session = await loadStudentSession(data.token, data.user);
    await applySession(data.token, session, remember);
  }, [applySession]);

  const loginWithPassword = useCallback(async (dni: string, password: string, { remember = true }: { remember?: boolean } = {}) => {
    const data = await apiRequest<AuthResponse>('/api/mobile/auth/login', {
      method: 'POST',
      body: { dni, password, remember },
    });
    if (!data.token || !data.user) {
      throw new Error('El servidor no devolvió una sesión');
    }
    const session = await loadStudentSession(data.token, data.user);
    await applySession(data.token, session, remember);
  }, [applySession]);

  const refreshCourses = useCallback(async () => {
    if (!token) return;
    const courses = await apiRequest<{ courses: CourseItem[] }>('/api/mobile/courses', { token });
    setUser((current) => (current ? { ...current, courses: courses.courses ?? [] } : current));
  }, [token]);

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        const stored = await readStoredToken();
        if (!stored) return;
        const data = await apiRequest<{ user: AuthResponse['user'] }>('/api/mobile/auth/me', { token: stored });
        if (cancelled || !data.user) return;
        const session = await loadStudentSession(stored, data.user);
        if (cancelled) return;
        setToken(stored);
        setUser(session);
      } catch {
        setApiToken(null);
        await clearStoredToken();
      } finally {
        if (!cancelled) setIsReady(true);
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isReady,
      login,
      loginWithPassword,
      loginDev,
      refreshCourses,
      logout,
    }),
    [user, isReady, login, loginWithPassword, loginDev, refreshCourses, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
