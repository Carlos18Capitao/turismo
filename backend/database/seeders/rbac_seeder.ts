import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Role from '#models/role'
import Permission from '#models/permission'

type PermissionCode =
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
  | 'export_reports'

const ALL_PERMISSIONS: Array<{
  code: PermissionCode
  category: string
  name: string
  description?: string
}> = [
  { code: 'view_dashboard', category: 'dashboard', name: 'Ver dashboard' },
  { code: 'search_bookings', category: 'bookings', name: 'Pesquisar reservas' },
  { code: 'create_booking', category: 'bookings', name: 'Criar reserva' },
  { code: 'manage_own_bookings', category: 'bookings', name: 'Gerir próprias reservas' },
  { code: 'manage_all_bookings', category: 'bookings', name: 'Gerir todas as reservas' },
  { code: 'view_travel_docs', category: 'bookings', name: 'Ver documentos de viagem' },
  { code: 'manage_profile', category: 'profile', name: 'Gerir perfil' },
  { code: 'submit_feedback', category: 'feedback', name: 'Enviar feedback' },
  { code: 'view_customers', category: 'customers', name: 'Ver clientes' },
  { code: 'manage_customers', category: 'customers', name: 'Gerir clientes' },
  { code: 'view_inventory', category: 'products', name: 'Ver inventário' },
  { code: 'manage_inventory', category: 'products', name: 'Gerir inventário' },
  { code: 'view_prices', category: 'products', name: 'Ver preços' },
  { code: 'manage_prices', category: 'products', name: 'Gerir preços' },
  { code: 'view_sales_reports', category: 'reports', name: 'Ver relatórios de vendas' },
  { code: 'view_suppliers', category: 'suppliers', name: 'Ver fornecedores' },
  { code: 'manage_suppliers', category: 'suppliers', name: 'Gerir fornecedores' },
  { code: 'view_financial', category: 'financial', name: 'Ver financeiro' },
  { code: 'manage_financial', category: 'financial', name: 'Gerir financeiro' },
  { code: 'view_users', category: 'users', name: 'Ver utilizadores' },
  { code: 'manage_users', category: 'users', name: 'Gerir utilizadores' },
  { code: 'manage_roles', category: 'users', name: 'Gerir roles' },
  { code: 'view_audit_logs', category: 'users', name: 'Ver auditoria' },
  { code: 'manage_settings', category: 'settings', name: 'Gerir configurações' },
  { code: 'view_reports', category: 'reports', name: 'Ver relatórios' },
  { code: 'export_reports', category: 'reports', name: 'Exportar relatórios' },
]

const ROLE_PERMISSIONS: Record<'admin' | 'agent' | 'client', PermissionCode[]> = {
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
  ],
  admin: [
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
}

export default class RbacSeeder extends BaseSeeder {
  async run() {
    const permissions = await Promise.all(
      ALL_PERMISSIONS.map((p) =>
        Permission.updateOrCreate(
          { code: p.code },
          {
            code: p.code,
            category: p.category,
            name: p.name,
            description: p.description ?? null,
          }
        )
      )
    )

    const byCode = new Map(permissions.map((p) => [p.code, p]))

    const adminRole = await Role.updateOrCreate(
      { name: 'admin' },
      { name: 'admin', description: 'Administrador', color: '#ef4444', isSystem: true }
    )
    const agentRole = await Role.updateOrCreate(
      { name: 'agent' },
      { name: 'agent', description: 'Agente de viagens', color: '#3b82f6', isSystem: true }
    )
    const clientRole = await Role.updateOrCreate(
      { name: 'client' },
      { name: 'client', description: 'Cliente', color: '#22c55e', isSystem: true }
    )

    await adminRole
      .related('permissions')
      .sync(ROLE_PERMISSIONS.admin.map((c) => byCode.get(c)!.id))
    await agentRole
      .related('permissions')
      .sync(ROLE_PERMISSIONS.agent.map((c) => byCode.get(c)!.id))
    await clientRole
      .related('permissions')
      .sync(ROLE_PERMISSIONS.client.map((c) => byCode.get(c)!.id))
  }
}
