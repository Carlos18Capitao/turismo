/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

router.get('/', async () => ({ status: 'ok' }))

router
  .group(() => {
    router.post('/auth/login', [() => import('#controllers/auth_controller'), 'login'])
    router.post('/auth/register', [() => import('#controllers/auth_controller'), 'register'])
    router.post('/auth/forgot-password', [
      () => import('#controllers/auth_controller'),
      'forgotPassword',
    ])
    router.post('/auth/refresh', [() => import('#controllers/auth_controller'), 'refresh'])
    router
      .get('/auth/me', [() => import('#controllers/auth_controller'), 'me'])
      .use([middleware.jwt()])
    router
      .patch('/auth/me', [() => import('#controllers/auth_controller'), 'updateMe'])
      .use([middleware.jwt()])
    router
      .post('/auth/me/avatar', [() => import('#controllers/auth_controller'), 'updateAvatar'])
      .use([middleware.jwt()])
    router
      .patch('/auth/change-password', [() => import('#controllers/auth_controller'), 'changePassword'])
      .use([middleware.jwt()])

    // Public file serving (avatars)
    router.get('/files/avatars/:name', [() => import('#controllers/files_controller'), 'avatar'])

    // Public Portal: active products
    router.get('/public/products', [() => import('#controllers/products_controller'), 'publicIndex'])
    // Public Portal: roteiros partilhados (visibility = public)
    router.get('/public/trips', [() => import('#controllers/trips_controller'), 'publicIndex'])

    // Admin: Users/Roles/Permissions/Audit
    router
      .group(() => {
        router.get('/', [() => import('#controllers/users_controller'), 'index'])
        router.post('/', [() => import('#controllers/users_controller'), 'store'])
        router.get('/:id', [() => import('#controllers/users_controller'), 'show'])
        router.patch('/:id', [() => import('#controllers/users_controller'), 'update'])
        router.delete('/:id', [() => import('#controllers/users_controller'), 'destroy'])
      })
      .prefix('/users')
      .use([middleware.jwt(), middleware.can({ permission: 'manage_users' })])

    router
      .group(() => {
        router.get('/', [() => import('#controllers/roles_controller'), 'index'])
        router.post('/', [() => import('#controllers/roles_controller'), 'store'])
        router.get('/:id', [() => import('#controllers/roles_controller'), 'show'])
        router.patch('/:id', [() => import('#controllers/roles_controller'), 'update'])
        router.delete('/:id', [() => import('#controllers/roles_controller'), 'destroy'])
        router.post('/:id/permissions', [
          () => import('#controllers/roles_controller'),
          'setPermissions',
        ])
      })
      .prefix('/roles')
      .use([middleware.jwt(), middleware.can({ permission: 'manage_roles' })])

    router
      .group(() => {
        router.get('/', [() => import('#controllers/permissions_controller'), 'index'])
      })
      .prefix('/permissions')
      .use([middleware.jwt(), middleware.can({ permission: 'manage_roles' })])

    router
      .group(() => {
        router.get('/', [() => import('#controllers/audit_logs_controller'), 'index'])
      })
      .prefix('/audit-logs')
      .use([middleware.jwt(), middleware.can({ permission: 'view_audit_logs' })])

    // Products
    router
      .group(() => {
        router
          .get('/', [() => import('#controllers/products_controller'), 'index'])
          .use([middleware.can({ permission: 'view_inventory' })])
        router
          .post('/', [() => import('#controllers/products_controller'), 'store'])
          .use([middleware.can({ permission: 'manage_inventory' })])
        router
          .get('/:id', [() => import('#controllers/products_controller'), 'show'])
          .use([middleware.can({ permission: 'view_inventory' })])
        router
          .patch('/:id', [() => import('#controllers/products_controller'), 'update'])
          .use([middleware.can({ permission: 'manage_inventory' })])
        router
          .delete('/:id', [() => import('#controllers/products_controller'), 'destroy'])
          .use([middleware.can({ permission: 'manage_inventory' })])

        router
          .get('/:id/variants', [() => import('#controllers/products_controller'), 'variants'])
          .use([middleware.can({ permission: 'view_inventory' })])

        router
          .get('/:id/seasonal-prices', [
            () => import('#controllers/products_controller'),
            'seasonalPrices',
          ])
          .use([middleware.can({ permission: 'view_prices' })])

        router
          .get('/:id/promotional-prices', [
            () => import('#controllers/products_controller'),
            'promotionalPrices',
          ])
          .use([middleware.can({ permission: 'view_prices' })])

        router
          .get('/:id/availability-rules', [
            () => import('#controllers/products_controller'),
            'availabilityRules',
          ])
          .use([middleware.can({ permission: 'view_inventory' })])
      })
      .prefix('/products')
      .use([middleware.jwt()])

    // Services (alias to Products)
    router
      .group(() => {
        router
          .post('/', [() => import('#controllers/products_controller'), 'store'])
          .use([middleware.can({ permission: 'manage_inventory' })])
      })
      .prefix('/services')
      .use([middleware.jwt()])

    // Customers
    router
      .group(() => {
        router
          .get('/', [() => import('#controllers/customers_controller'), 'index'])
          .use([middleware.can({ permission: 'view_customers' })])
        router
          .post('/', [() => import('#controllers/customers_controller'), 'store'])
          .use([middleware.can({ permission: 'manage_customers' })])
        router
          .get('/:id', [() => import('#controllers/customers_controller'), 'show'])
          .use([middleware.can({ permission: 'view_customers' })])
        router
          .patch('/:id', [() => import('#controllers/customers_controller'), 'update'])
          .use([middleware.can({ permission: 'manage_customers' })])
        router
          .delete('/:id', [() => import('#controllers/customers_controller'), 'destroy'])
          .use([middleware.can({ permission: 'manage_customers' })])
        router
          .get('/:id/interactions', [
            () => import('#controllers/customers_controller'),
            'interactions',
          ])
          .use([middleware.can({ permission: 'view_customers' })])
        router
          .get('/:id/feedback', [() => import('#controllers/customers_controller'), 'feedback'])
          .use([middleware.can({ permission: 'view_customers' })])
      })
      .prefix('/customers')
      .use([middleware.jwt()])

    // Suppliers
    router
      .group(() => {
        router
          .get('/', [() => import('#controllers/suppliers_controller'), 'index'])
          .use([middleware.can({ permission: 'view_suppliers' })])
        router
          .post('/', [() => import('#controllers/suppliers_controller'), 'store'])
          .use([middleware.can({ permission: 'manage_suppliers' })])
        router
          .get('/:id', [() => import('#controllers/suppliers_controller'), 'show'])
          .use([middleware.can({ permission: 'view_suppliers' })])
        router
          .patch('/:id', [() => import('#controllers/suppliers_controller'), 'update'])
          .use([middleware.can({ permission: 'manage_suppliers' })])
        router
          .delete('/:id', [() => import('#controllers/suppliers_controller'), 'destroy'])
          .use([middleware.can({ permission: 'manage_suppliers' })])
        router
          .get('/:id/contracts', [() => import('#controllers/suppliers_controller'), 'contracts'])
          .use([middleware.can({ permission: 'view_suppliers' })])
        router
          .get('/:id/payments', [() => import('#controllers/suppliers_controller'), 'payments'])
          .use([middleware.can({ permission: 'view_suppliers' })])
      })
      .prefix('/suppliers')
      .use([middleware.jwt()])

    // Trips
    router
      .group(() => {
        router
          .get('/', [() => import('#controllers/trips_controller'), 'index'])
          .use([middleware.can({ permission: 'view_dashboard' })])
        router
          .post('/', [() => import('#controllers/trips_controller'), 'store'])
          .use([middleware.can({ permission: 'manage_all_bookings' })])
        router
          .get('/:id', [() => import('#controllers/trips_controller'), 'show'])
          .use([middleware.can({ permission: 'view_dashboard' })])
        router
          .patch('/:id', [() => import('#controllers/trips_controller'), 'update'])
          .use([middleware.can({ permission: 'manage_all_bookings' })])
        router
          .delete('/:id', [() => import('#controllers/trips_controller'), 'destroy'])
          .use([middleware.can({ permission: 'manage_all_bookings' })])
      })
      .prefix('/trips')
      .use([middleware.jwt()])

    // My Trips (personal trips)
    router
      .group(() => {
        router.get('/shareable-users', [() => import('#controllers/trips_controller'), 'shareableUsers'])
        router.get('/reviews', [() => import('#controllers/reviews_controller'), 'myIndex'])
        router.post('/reviews', [() => import('#controllers/reviews_controller'), 'myStore'])
        router.get('/trips', [() => import('#controllers/trips_controller'), 'myIndex'])
        router.post('/trips', [() => import('#controllers/trips_controller'), 'myStore'])
        router.get('/trips/:id', [() => import('#controllers/trips_controller'), 'myShow'])
        router.patch('/trips/:id', [() => import('#controllers/trips_controller'), 'myUpdate'])
      })
      .prefix('/my')
      .use([middleware.jwt()])

    // Bookings
    router
      .group(() => {
        router
          .get('/', [() => import('#controllers/bookings_controller'), 'index'])
          .use([middleware.can({ permission: 'search_bookings' })])
        router
          .post('/', [() => import('#controllers/bookings_controller'), 'store'])
          .use([middleware.can({ permission: 'create_booking' })])
        router
          .get('/:id', [() => import('#controllers/bookings_controller'), 'show'])
          .use([middleware.can({ permission: 'search_bookings' })])
        router
          .patch('/:id', [() => import('#controllers/bookings_controller'), 'update'])
          .use([middleware.can({ permission: 'manage_own_bookings' })])
        router
          .post('/:id/payment', [() => import('#controllers/bookings_controller'), 'payment'])
          .use([middleware.can({ permission: 'manage_all_bookings' })])
        router
          .post('/:id/cancel', [() => import('#controllers/bookings_controller'), 'cancel'])
          .use([middleware.can({ permission: 'manage_own_bookings' })])
      })
      .prefix('/bookings')
      .use([middleware.jwt()])

    // Financial
    router
      .group(() => {
        router
          .get('/summary', [() => import('#controllers/financial_controller'), 'summary'])
          .use([middleware.can({ permission: 'view_financial' })])
        router
          .get('/transactions', [() => import('#controllers/financial_controller'), 'transactions'])
          .use([middleware.can({ permission: 'view_financial' })])
        router
          .post('/transactions', [
            () => import('#controllers/financial_controller'),
            'createTransaction',
          ])
          .use([middleware.can({ permission: 'manage_financial' })])
        router
          .get('/invoices', [() => import('#controllers/financial_controller'), 'invoices'])
          .use([middleware.can({ permission: 'view_financial' })])
        router
          .post('/invoices', [() => import('#controllers/financial_controller'), 'createInvoice'])
          .use([middleware.can({ permission: 'manage_financial' })])
        router
          .post('/invoices/:id/pay', [
            () => import('#controllers/financial_controller'),
            'payInvoice',
          ])
          .use([middleware.can({ permission: 'manage_financial' })])
        router
          .get('/commissions', [() => import('#controllers/financial_controller'), 'commissions'])
          .use([middleware.can({ permission: 'view_financial' })])
        router
          .post('/commissions', [
            () => import('#controllers/financial_controller'),
            'createCommission',
          ])
          .use([middleware.can({ permission: 'manage_financial' })])
        router
          .post('/commissions/:id/approve', [
            () => import('#controllers/financial_controller'),
            'approveCommission',
          ])
          .use([middleware.can({ permission: 'manage_financial' })])
        router
          .post('/commissions/:id/pay', [
            () => import('#controllers/financial_controller'),
            'payCommission',
          ])
          .use([middleware.can({ permission: 'manage_financial' })])
      })
      .prefix('/financial')
      .use([middleware.jwt()])

    // Reports
    router
      .group(() => {
        router
          .get('/kpis', [() => import('#controllers/reports_controller'), 'kpis'])
          .use([middleware.can({ permission: 'view_reports' })])
        router
          .get('/sales', [() => import('#controllers/reports_controller'), 'sales'])
          .use([middleware.can({ permission: 'view_reports' })])
        router
          .get('/inventory', [() => import('#controllers/reports_controller'), 'inventory'])
          .use([middleware.can({ permission: 'view_reports' })])
        router
          .get('/customers', [() => import('#controllers/reports_controller'), 'customers'])
          .use([middleware.can({ permission: 'view_reports' })])
        router
          .get('/campaigns', [() => import('#controllers/reports_controller'), 'campaigns'])
          .use([middleware.can({ permission: 'view_reports' })])
        router
          .post('/:type/export', [() => import('#controllers/reports_controller'), 'export'])
          .use([middleware.can({ permission: 'export_reports' })])
      })
      .prefix('/reports')
      .use([middleware.jwt()])

    // Geocoding proxy (Nominatim) — evita CORS no browser e reduz uso indevido
    router
      .group(() => {
        router.get('/search', [() => import('#controllers/geocode_controller'), 'search'])
      })
      .prefix('/geocode')
      .use([middleware.jwt()])
  })
  .prefix('/api/v1')
