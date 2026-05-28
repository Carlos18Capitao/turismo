import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { User, UserRole } from '@/types/user';
import { mockUsers, mockRoles } from '@/data/users';
import { apiFetch } from '@/lib/apiClient';

type Permission = 
  | 'view_dashboard'
  | 'search_bookings'
  | 'create_booking'
  | 'manage_own_bookings'
  | 'manage_all_bookings'
  | 'view_travel_docs'
  | 'manage_profile'
  | 'submit_feedback'
  | 'view_customers'
  | 'manage_customers'
  | 'view_inventory'
  | 'manage_inventory'
  | 'view_prices'
  | 'manage_prices'
  | 'view_sales_reports'
  | 'view_suppliers'
  | 'manage_suppliers'
  | 'view_financial'
  | 'manage_financial'
  | 'view_users'
  | 'manage_users'
  | 'manage_roles'
  | 'view_audit_logs'
  | 'manage_settings'
  | 'view_reports'
  | 'export_reports';

// Permission sets by role
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  client: [
    'view_dashboard',
    'search_bookings',
    'create_booking',
    'manage_own_bookings',
    'view_travel_docs',
    'manage_profile',
    'submit_feedback',
  ],
  agent: [
    // All client permissions
    'view_dashboard',
    'search_bookings',
    'create_booking',
    'manage_own_bookings',
    'view_travel_docs',
    'manage_profile',
    'submit_feedback',
    // Agent-specific permissions
    'manage_all_bookings',
    'view_customers',
    'manage_customers',
    'view_inventory',
    'view_prices',
    'view_sales_reports',
    'view_suppliers',
    'view_reports',
    'export_reports',
  ],
  admin: [
    // All agent permissions
    'view_dashboard',
    'search_bookings',
    'create_booking',
    'manage_own_bookings',
    'view_travel_docs',
    'manage_profile',
    'submit_feedback',
    'manage_all_bookings',
    'view_customers',
    'manage_customers',
    'view_inventory',
    'view_prices',
    'view_sales_reports',
    'view_suppliers',
    'view_reports',
    'export_reports',
    // Admin-specific permissions
    'manage_inventory',
    'manage_prices',
    'manage_suppliers',
    'view_financial',
    'manage_financial',
    'view_users',
    'manage_users',
    'manage_roles',
    'view_audit_logs',
    'manage_settings',
  ],
};

interface AuthContextType {
  currentUser: User | null;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  me: BackendMe | null;
  refreshMe: () => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  canAccessRoute: (route: string) => boolean;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { name: string; email: string; password: string }) => Promise<void>;
  forgotPassword: (payload: { email: string }) => Promise<void>;
  logout: () => void;
  getRoleName: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Route permission mapping
const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  '/': ['view_dashboard'],
  '/bookings': ['search_bookings', 'create_booking'],
  '/customers': ['view_customers'],
  '/products': ['view_inventory'],
  '/suppliers': ['view_suppliers'],
  '/financial': ['view_financial'],
  '/users': ['view_users'],
  '/reports': ['view_reports'],
  '/settings': ['manage_settings'],
};

type BackendMe = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  department: string | null;
  profile: Record<string, unknown> | null;
  preferences: Record<string, unknown>;
  passwordChangedAt?: string | null;
  roles: Array<{ id: string; name: string }>;
  permissions: string[];
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('admin');
  const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem('access_token'));
  const [backendPermissions, setBackendPermissions] = useState<Set<string> | null>(null);
  const [backendMe, setBackendMe] = useState<BackendMe | null>(null);
  const [backendRoleName, setBackendRoleName] = useState<string | null>(null);

  // Demo bridge: optionally obtain a backend JWT so protected routes work
  useEffect(() => {
    const existing = localStorage.getItem('access_token');
    if (existing) {
      setAccessToken(existing);
      return;
    }
    const demoAutoLogin = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_DEMO_AUTO_LOGIN;
    if (demoAutoLogin !== 'true') return;

    (async () => {
      try {
        const res = await apiFetch<{ access_token: string }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: 'admin@local.test', password: 'admin123' }),
        });
        if (res?.access_token) {
          localStorage.setItem('access_token', res.access_token);
          setAccessToken(res.access_token);
        }
      } catch {
        // If backend isn't running/seeded yet, UI will still work with mock auth
      }
    })();
  }, []);

  const syncMe = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setBackendPermissions(null);
      setBackendMe(null);
      setBackendRoleName(null);
      return;
    }

    try {
      const me = await apiFetch<BackendMe>('/auth/me', { method: 'GET' });

      setBackendMe(me);
      setBackendPermissions(new Set(me.permissions ?? []));
      setBackendRoleName((me.roles ?? []).map((role) => role.name).filter(Boolean).join(', ') || null);

      const roleNames = (me.roles ?? []).map((r) => String(r.name).toLowerCase());
      const inferred: UserRole =
        roleNames.includes('admin') ? 'admin' : roleNames.includes('agent') ? 'agent' : 'client';
      setCurrentRole(inferred);
    } catch {
      // Token invalid or backend unavailable; keep UI usable but require re-login for protected routes.
      localStorage.removeItem('access_token');
      setAccessToken(null);
      setBackendPermissions(null);
      setBackendMe(null);
      setBackendRoleName(null);
    }
  }, []);

  useEffect(() => {
    void syncMe();
  }, [syncMe, accessToken]);
  
  // Get a mock user based on current role
  const currentUser = useMemo(() => {
    if (backendMe) {
      // Minimal mapping to app's User shape used across UI.
      const role = mockRoles.find((r) => r.name.toLowerCase().includes(currentRole));
      const fallback = mockUsers[0];
      return {
        ...fallback,
        id: backendMe.id,
        email: backendMe.email,
        name: backendMe.name,
        phone: backendMe.phone ?? undefined,
        roleId: role?.id ?? fallback.roleId,
      };
    }
    const role = mockRoles.find(r => r.name.toLowerCase().includes(currentRole));
    if (!role) return mockUsers[0];
    return mockUsers.find(u => u.roleId === role.id) || mockUsers[0];
  }, [currentRole, backendMe]);

  const hasPermission = useCallback((permission: Permission): boolean => {
    if (backendPermissions) return backendPermissions.has(permission);
    return ROLE_PERMISSIONS[currentRole]?.includes(permission) ?? false;
  }, [currentRole]);

  const hasAnyPermission = useCallback((permissions: Permission[]): boolean => {
    return permissions.some(p => hasPermission(p));
  }, [hasPermission]);

  const hasAllPermissions = useCallback((permissions: Permission[]): boolean => {
    return permissions.every(p => hasPermission(p));
  }, [hasPermission]);

  const canAccessRoute = useCallback((route: string): boolean => {
    const requiredPermissions = ROUTE_PERMISSIONS[route];
    if (!requiredPermissions) return true; // Route not restricted
    return hasAnyPermission(requiredPermissions);
  }, [hasAnyPermission]);

  const login = useCallback(async (payload: { email: string; password: string }) => {
    const res = await apiFetch<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res?.access_token) throw new Error('Login falhou');
    localStorage.setItem('access_token', res.access_token);
    setAccessToken(res.access_token);
    await syncMe();
  }, [syncMe]);

  const register = useCallback(
    async (payload: { name: string; email: string; password: string }) => {
      const res = await apiFetch<{ access_token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res?.access_token) throw new Error('Registo falhou');
      localStorage.setItem('access_token', res.access_token);
      setAccessToken(res.access_token);
      await syncMe();
    },
    [syncMe]
  );

  const forgotPassword = useCallback(async (payload: { email: string }) => {
    await apiFetch<{ code: string; message?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    setAccessToken(null);
    setBackendPermissions(null);
    setBackendMe(null);
    setBackendRoleName(null);
  }, []);

  const getRoleName = useCallback((): string => {
    if (backendRoleName) return backendRoleName;
    switch (currentRole) {
      case 'admin': return 'Administrador';
      case 'agent': return 'Agente de Viagens';
      case 'client': return 'Cliente';
      default: return 'Utilizador';
    }
  }, [backendRoleName, currentRole]);

  const value: AuthContextType = {
    currentUser,
    currentRole,
    setCurrentRole,
    me: backendMe,
    refreshMe: syncMe,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessRoute,
    isAuthenticated: Boolean(accessToken),
    login,
    register,
    forgotPassword,
    logout,
    getRoleName,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export type { Permission };
