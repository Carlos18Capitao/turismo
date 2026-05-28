export type UserRole = 'admin' | 'agent' | 'client';

export type PermissionCategory = 'products' | 'bookings' | 'customers' | 'financial' | 'suppliers' | 'users' | 'reports';

export interface Permission {
  id: string;
  category: PermissionCategory;
  name: string;
  description: string;
  code: string;
}

export interface RolePermission {
  roleId: string;
  permissionId: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  color: string;
  permissions: string[]; // Permission IDs
  isSystem: boolean; // System roles cannot be deleted
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  roleId: string;
  /** Role names from backend (for filtering staff vs client-only accounts) */
  roleNames?: string[];
  status: 'active' | 'inactive' | 'suspended';
  phone?: string;
  department?: string;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type AuditAction = 
  | 'login' 
  | 'logout' 
  | 'create' 
  | 'update' 
  | 'delete' 
  | 'view' 
  | 'export' 
  | 'approve' 
  | 'reject'
  | 'payment';

export type AuditModule = 
  | 'auth' 
  | 'users' 
  | 'products' 
  | 'bookings' 
  | 'customers' 
  | 'financial' 
  | 'suppliers';

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: AuditAction;
  module: AuditModule;
  description: string;
  details?: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}

export const USER_STATUS_LABELS: Record<User['status'], string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  suspended: 'Suspenso',
};

export const USER_STATUS_COLORS: Record<User['status'], string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  suspended: 'bg-red-100 text-red-800',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  agent: 'Agente',
  client: 'Cliente',
};

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  login: 'Login',
  logout: 'Logout',
  create: 'Criação',
  update: 'Atualização',
  delete: 'Eliminação',
  view: 'Visualização',
  export: 'Exportação',
  approve: 'Aprovação',
  reject: 'Rejeição',
  payment: 'Pagamento',
};

export const AUDIT_MODULE_LABELS: Record<AuditModule, string> = {
  auth: 'Autenticação',
  users: 'Utilizadores',
  products: 'Produtos',
  bookings: 'Reservas',
  customers: 'Clientes',
  financial: 'Financeiro',
  suppliers: 'Fornecedores',
};

export const PERMISSION_CATEGORY_LABELS: Record<PermissionCategory, string> = {
  products: 'Produtos',
  bookings: 'Reservas',
  customers: 'Clientes',
  financial: 'Financeiro',
  suppliers: 'Fornecedores',
  users: 'Utilizadores',
  reports: 'Relatórios',
};
