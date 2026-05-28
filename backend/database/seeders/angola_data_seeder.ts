import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { randomUUID } from 'node:crypto'
import Supplier from '#models/supplier'
import User from '#models/user'
import AngolasSuppliersSeeder from './angola_suppliers_seeder.js'
import AngolaProductsSeeder from './angola_products_seeder.js'
import AngolaCustomersSeeder from './angola_customers_seeder.js'
import AngolaBookingsSeeder from './angola_bookings_seeder.js'
import AngolaFinancialSeeder from './angola_financial_seeder.js'
import AngolaTripsSeeder from './angola_trips_seeder.js'

/**
 * Orquestrador principal do seed de dados turísticos de Angola.
 *
 * Execução:
 *   cd backend && node ace db:seed --files database/seeders/angola_data_seeder
 *
 * Para executar separadamente cada secção, use os seeders individuais:
 *   node ace db:seed --files database/seeders/angola_suppliers_seeder
 *   node ace db:seed --files database/seeders/angola_products_seeder
 *   node ace db:seed --files database/seeders/angola_customers_seeder
 *   node ace db:seed --files database/seeders/angola_bookings_seeder
 *   node ace db:seed --files database/seeders/angola_financial_seeder
 *   node ace db:seed --files database/seeders/angola_trips_seeder
 */
export default class AngolaDataSeeder extends BaseSeeder {
  async run() {
    // Guard: verificar se o seed já foi executado
    const alreadySeeded = await Supplier.findBy('email', 'contacto@taag.ao')
    if (alreadySeeded) {
      console.log('[Angola Seeder] Dados já existem. A saltar seed.')
      console.log('[Angola Seeder] Para re-executar, remova os dados existentes primeiro.')
      return
    }

    // Obter utilizador admin para as viagens
    const admin = await User.findBy('email', 'admin@local.test')
    const adminId = admin?.id ?? randomUUID()
    const adminName = admin?.name ?? 'Administrador'

    console.log('\n╔══════════════════════════════════════════════════╗')
    console.log('║   ANGOLA TOURISM DATA SEEDER                     ║')
    console.log('║   Pontos Turísticos de Angola                     ║')
    console.log('╚══════════════════════════════════════════════════╝\n')

    // ─── 1. FORNECEDORES ──────────────────────────────────────────────────────
    console.log('[1/6] Criando fornecedores angolanos...')
    const suppliersSeeder = new AngolasSuppliersSeeder(this.client)
    const supplierMap = await suppliersSeeder.createSuppliers()
    console.log(`      ✓ ${Object.keys(supplierMap).length} fornecedores criados`)

    // ─── 2. PRODUTOS ──────────────────────────────────────────────────────────
    console.log('[2/6] Criando produtos turísticos de Angola...')
    const productsSeeder = new AngolaProductsSeeder(this.client)
    const products = await productsSeeder.createProducts()
    console.log(`      ✓ ${products.length} produtos criados`)
    const byType = products.reduce<Record<string, number>>((acc, p) => {
      acc[p.type] = (acc[p.type] ?? 0) + 1
      return acc
    }, {})
    Object.entries(byType).forEach(([t, n]) => console.log(`        → ${n} ${t}(s)`))

    // ─── 3. CLIENTES ──────────────────────────────────────────────────────────
    console.log('[3/6] Criando clientes...')
    const customersSeeder = new AngolaCustomersSeeder(this.client)
    const customers = await customersSeeder.createCustomers()
    console.log(`      ✓ ${customers.length} clientes criados`)

    // ─── 4. RESERVAS ──────────────────────────────────────────────────────────
    console.log('[4/6] Criando reservas...')
    const bookingsSeeder = new AngolaBookingsSeeder(this.client)
    const bookings = await bookingsSeeder.createBookings(products, customers)
    console.log(`      ✓ ${bookings.length} reservas criadas`)
    const byStatus = bookings.reduce<Record<string, number>>((acc, b) => {
      acc[b.status] = (acc[b.status] ?? 0) + 1
      return acc
    }, {})
    Object.entries(byStatus).forEach(([s, n]) => console.log(`        → ${n} ${s}`))

    // ─── 5. DADOS FINANCEIROS ─────────────────────────────────────────────────
    console.log('[5/6] Criando dados financeiros...')
    const financialSeeder = new AngolaFinancialSeeder(this.client)
    await financialSeeder.createFinancial(bookings, customers, adminId)
    console.log('      ✓ Transacções, faturas, comissões e campanhas criadas')

    // ─── 6. VIAGENS ───────────────────────────────────────────────────────────
    console.log('[6/6] Criando viagens planeadas...')
    const tripsSeeder = new AngolaTripsSeeder(this.client)
    await tripsSeeder.createTrips(adminId, adminName)
    console.log('      ✓ 5 viagens por Angola criadas')

    console.log('\n╔══════════════════════════════════════════════════╗')
    console.log('║   SEED CONCLUÍDO COM SUCESSO!                    ║')
    console.log('╠══════════════════════════════════════════════════╣')
    console.log(`║  Fornecedores : ${String(Object.keys(supplierMap).length).padEnd(33)}║`)
    console.log(`║  Produtos     : ${String(products.length).padEnd(33)}║`)
    console.log(`║  Clientes     : ${String(customers.length).padEnd(33)}║`)
    console.log(`║  Reservas     : ${String(bookings.length).padEnd(33)}║`)
    console.log('║  Viagens      : 5                                ║')
    console.log('║  Campanhas    : 5                                ║')
    console.log('╚══════════════════════════════════════════════════╝\n')

  }
}
