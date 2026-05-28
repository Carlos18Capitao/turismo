import { User, Role, Permission, AuditLog } from "@/types/user";

export const userService = {
  // Users
  createUser(user: Omit<User, "id" | "createdAt" | "updatedAt">): User {
    return { ...user, id: `user-${Date.now()}`, createdAt: new Date(), updatedAt: new Date() };
  },

  updateUser(users: User[], id: string, updates: Partial<User>): User[] {
    return users.map((u) => (u.id === id ? { ...u, ...updates, updatedAt: new Date() } : u));
  },

  removeUser(users: User[], id: string): User[] {
    return users.filter((u) => u.id !== id);
  },

  changeStatus(users: User[], id: string, status: User["status"]): User[] {
    return users.map((u) => (u.id === id ? { ...u, status, updatedAt: new Date() } : u));
  },

  findById(users: User[], id: string): User | undefined {
    return users.find((u) => u.id === id);
  },

  filterByRole(users: User[], roleId: string): User[] {
    return users.filter((u) => u.roleId === roleId);
  },

  // Roles
  createRole(role: Omit<Role, "id" | "createdAt" | "updatedAt" | "isSystem">): Role {
    return { ...role, id: `role-${Date.now()}`, isSystem: false, createdAt: new Date(), updatedAt: new Date() };
  },

  updateRole(roles: Role[], id: string, updates: Partial<Role>): Role[] {
    return roles.map((r) => (r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r));
  },

  removeRole(roles: Role[], id: string, users: User[]): { success: boolean; roles: Role[] } {
    const role = roles.find((r) => r.id === id);
    if (!role || role.isSystem) return { success: false, roles };
    if (users.some((u) => u.roleId === id)) return { success: false, roles };
    return { success: true, roles: roles.filter((r) => r.id !== id) };
  },

  findRoleById(roles: Role[], id: string): Role | undefined {
    return roles.find((r) => r.id === id);
  },

  // Permissions
  getPermissionsByRole(roles: Role[], permissions: Permission[], roleId: string): Permission[] {
    const role = roles.find((r) => r.id === roleId);
    if (!role) return [];
    return permissions.filter((p) => role.permissions.includes(p.id));
  },

  getPermissionsByCategory(permissions: Permission[], category: Permission["category"]): Permission[] {
    return permissions.filter((p) => p.category === category);
  },

  // Audit
  createAuditLog(
    userId: string,
    userName: string,
    action: AuditLog["action"],
    module: AuditLog["module"],
    description: string,
    details?: Record<string, unknown>
  ): AuditLog {
    return {
      id: `log-${Date.now()}`,
      userId,
      userName,
      action,
      module,
      description,
      details,
      ipAddress: "192.168.1.100",
      userAgent: navigator.userAgent,
      timestamp: new Date(),
    };
  },

  // Stats
  getStats(users: User[], roles: Role[], auditLogs: AuditLog[]) {
    const activeUsers = users.filter((u) => u.status === "active").length;
    const recentLogins = users.filter((u) => {
      if (!u.lastLogin) return false;
      const dayAgo = new Date();
      dayAgo.setDate(dayAgo.getDate() - 1);
      return u.lastLogin > dayAgo;
    }).length;

    return {
      totalUsers: users.length,
      activeUsers,
      inactiveUsers: users.filter((u) => u.status === "inactive").length,
      suspendedUsers: users.filter((u) => u.status === "suspended").length,
      totalRoles: roles.length,
      recentLogins,
      totalAuditLogs: auditLogs.length,
    };
  },
};
