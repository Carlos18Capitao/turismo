import { useCallback, useEffect, useMemo, useState } from "react";
import { User, Role, Permission, AuditLog } from "@/types/user";
import { mockPermissions, mockAuditLogs } from "@/data/users";
import * as usersApi from "@/services/usersApi";
import * as rolesApi from "@/services/rolesApi";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions] = useState<Permission[]>(mockPermissions);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const addAuditLog = useCallback(
    (userId: string, userName: string, action: AuditLog["action"], module: AuditLog["module"], description: string, details?: Record<string, unknown>) => {
      const log: AuditLog = {
        id: crypto.randomUUID(),
        userId,
        userName,
        action,
        module,
        description,
        details,
        ipAddress: "0.0.0.0",
        userAgent: navigator.userAgent,
        timestamp: new Date(),
      };
      setAuditLogs((prev) => [log, ...prev]);
    },
    []
  );

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [rolesList, usersList] = await Promise.all([rolesApi.listRoles({ perPage: 100 }), usersApi.listUsers({ perPage: 200 })]);
      setRoles(rolesList);
      setUsers(usersList);
    } catch (e) {
      setError(e as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // User operations
  const addUser = useCallback(async (user: Omit<User, "id" | "createdAt" | "updatedAt">) => {
    const newUser = await usersApi.createUser({
      name: user.name,
      email: user.email,
      phone: user.phone,
      department: user.department,
      roleId: user.roleId,
      status: user.status,
    });
    setUsers((prev) => [...prev, newUser]);
    addAuditLog("user-1", "Carlos Silva", "create", "users", `Criou novo utilizador "${user.name}"`);
    return newUser;
  }, [addAuditLog]);

  const updateUser = useCallback(async (id: string, updates: Partial<User>) => {
    const saved = await usersApi.updateUser(id, {
      name: updates.name,
      email: updates.email,
      phone: updates.phone,
      department: updates.department,
      roleId: updates.roleId,
      status: updates.status,
    });
    setUsers((prev) => prev.map((u) => (u.id === id ? saved : u)));
    const user = users.find((u) => u.id === id);
    if (user) addAuditLog("user-1", "Carlos Silva", "update", "users", `Atualizou utilizador "${user.name}"`);
  }, [users, addAuditLog]);

  const deleteUser = useCallback(async (id: string) => {
    const user = users.find((u) => u.id === id);
    await usersApi.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (user) addAuditLog("user-1", "Carlos Silva", "delete", "users", `Eliminou utilizador "${user.name}"`);
  }, [users, addAuditLog]);

  const changeUserStatus = useCallback(async (id: string, status: User["status"]) => {
    const user = users.find((u) => u.id === id);
    const saved = await usersApi.updateUser(id, { status });
    setUsers((prev) => prev.map((u) => (u.id === id ? saved : u)));
    if (user) {
      const actionText = status === "active" ? "Ativou" : status === "suspended" ? "Suspendeu" : "Desativou";
      addAuditLog("user-1", "Carlos Silva", "update", "users", `${actionText} conta do utilizador "${user.name}"`);
    }
  }, [users, addAuditLog]);

  // Role operations
  const addRole = useCallback((role: Omit<Role, "id" | "createdAt" | "updatedAt" | "isSystem">) => {
    // Still managed by existing UI logic; backend wiring can be added when needed.
    const newRole: Role = {
      ...role,
      id: crypto.randomUUID(),
      isSystem: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setRoles((prev) => [...prev, newRole]);
    addAuditLog("user-1", "Carlos Silva", "create", "users", `Criou novo role "${role.name}"`);
    return newRole;
  }, [addAuditLog]);

  const updateRole = useCallback((id: string, updates: Partial<Role>) => {
    setRoles((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r)));
    const role = roles.find((r) => r.id === id);
    if (role) addAuditLog("user-1", "Carlos Silva", "update", "users", `Atualizou role "${role.name}"`);
  }, [roles, addAuditLog]);

  const deleteRole = useCallback((id: string) => {
    const role = roles.find((r) => r.id === id);
    setRoles((prev) => prev.filter((r) => r.id !== id));
    if (role) addAuditLog("user-1", "Carlos Silva", "delete", "users", `Eliminou role "${role.name}"`);
  }, [roles, users, addAuditLog]);

  // Getters
  const getUserById = useCallback((id: string) => users.find((u) => u.id === id), [users]);
  const getRoleById = useCallback((id: string) => roles.find((r) => r.id === id), [roles]);
  const getUsersByRole = useCallback((roleId: string) => users.filter((u) => u.roleId === roleId), [users]);
  const getPermissionsByRole = useCallback((_roleId: string) => [], []);
  const getPermissionsByCategory = useCallback((category: Permission["category"]) => permissions.filter((p) => p.category === category), [permissions]);

  const stats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status === "active").length;
    const suspendedUsers = users.filter((u) => u.status === "suspended").length;
    const inactiveUsers = users.filter((u) => u.status === "inactive").length;
    const totalRoles = roles.length;
    const dayAgo = new Date();
    dayAgo.setDate(dayAgo.getDate() - 1);
    const recentLogins = users.filter((u) => (u.lastLogin ? u.lastLogin > dayAgo : false)).length;

    return {
      totalUsers,
      activeUsers,
      inactiveUsers,
      suspendedUsers,
      totalRoles,
      recentLogins,
      totalAuditLogs: auditLogs.length,
    } as any;
  }, [users, roles, auditLogs]);
  const getStats = useCallback(() => stats, [stats]);

  return {
    users, roles, permissions, auditLogs,
    addUser, updateUser, deleteUser, changeUserStatus,
    addRole, updateRole, deleteRole, addAuditLog,
    getUserById, getRoleById, getUsersByRole, getPermissionsByRole, getPermissionsByCategory, getStats,
    isLoading,
    error,
    refresh,
  };
}
