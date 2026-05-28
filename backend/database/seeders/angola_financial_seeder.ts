import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'
import { randomUUID } from 'node:crypto'
import type { BookingSeed } from './angola_bookings_seeder.js'
import type { CustomerSeed } from './angola_customers_seeder.js'

export default class AngolaFinancialSeeder extends BaseSeeder {
  async run(): Promise<void> {
    await this.createFinancial([], [], randomUUID())
  }

  async createFinancial(bookings: BookingSeed[], customers: CustomerSeed[], adminId: string): Promise<void> {
    const ts = new Date().toISOString()

    // ─── TRANSACÇÕES ────────────────────────────────────────────────────────────
    // Income: das reservas completed e confirmed
    const incomeTxns = bookings
      .filter((b) => b.status === 'completed' || b.status === 'confirmed')
      .map((b, i) => {
        const customer = customers.find((c) => c.id === b.customerId)
        const date = new Date(Date.now() - (bookings.length - i) * 5 * 86400000)
        return {
          id: randomUUID(),
          type: 'income',
          category: 'booking',
          description: `Pagamento reserva ${b.productName} — ${customer?.firstName ?? ''} ${customer?.lastName ?? ''}`,
          amount: b.totalPrice,
          date: date.toISOString().split('T')[0],
          reference: `BK-ANG-${String(i + 1).padStart(3, '0')}`,
          booking_id: b.id,
          customer_id: b.customerId,
          notes: null,
          created_at: ts,
          updated_at: ts,
        }
      })

    // Expenses: operacionais
    const expenseTxns = [
      { description: 'Salários equipa Luanda — Janeiro 2025', category: 'salary', amount: 8500, date: '2025-01-31' },
      { description: 'Salários equipa Luanda — Fevereiro 2025', category: 'salary', amount: 8500, date: '2025-02-28' },
      { description: 'Salários equipa Luanda — Março 2025', category: 'salary', amount: 8700, date: '2025-03-31' },
      { description: 'Campanha Marketing Digital Q1 2025', category: 'marketing', amount: 3200, date: '2025-01-15' },
      { description: 'Renovação licenças de software — 2025', category: 'operational', amount: 1800, date: '2025-01-05' },
      { description: 'Aluguer de escritório Luanda — Q1 2025', category: 'operational', amount: 4500, date: '2025-01-01' },
      { description: 'Comissão agentes — Janeiro 2025', category: 'commission', amount: 2100, date: '2025-02-05' },
      { description: 'Campanha Redes Sociais — Verão Angola 2025', category: 'marketing', amount: 5500, date: '2025-04-01' },
      { description: 'Aluguer de escritório Luanda — Q2 2025', category: 'operational', amount: 4500, date: '2025-04-01' },
      { description: 'Comissão agentes — Fevereiro 2025', category: 'commission', amount: 2450, date: '2025-03-05' },
      { description: 'Seguro frota veículos 4x4 — 2025', category: 'operational', amount: 6200, date: '2025-01-10' },
      { description: 'Formação guias turísticos — Março 2025', category: 'operational', amount: 1200, date: '2025-03-15' },
    ].map((e) => ({
      id: randomUUID(),
      type: 'expense',
      category: e.category,
      description: e.description,
      amount: e.amount,
      date: e.date,
      reference: null,
      booking_id: null,
      customer_id: null,
      notes: null,
      created_at: ts,
      updated_at: ts,
    }))

    if (incomeTxns.length > 0) {
      await db.table('transactions').insert(incomeTxns)
    }
    await db.table('transactions').insert(expenseTxns)

    // ─── FATURAS ────────────────────────────────────────────────────────────────
    const completedBookings = bookings.filter((b) => b.status === 'completed')
    let invoiceCounter = 1

    for (const booking of completedBookings) {
      const customer = customers.find((c) => c.id === booking.customerId)
      if (!customer) continue

      const subtotal = booking.totalPrice
      const tax = Math.round(subtotal * 0.14) // 14% IVA Angola
      const total = subtotal + tax
      const invoiceId = randomUUID()
      const invoiceNumber = `FT-ANG-2025-${String(invoiceCounter).padStart(3, '0')}`
      const issueDate = new Date(Date.now() - (completedBookings.length - invoiceCounter + 10) * 5 * 86400000)
      const dueDate = new Date(issueDate.getTime() + 30 * 86400000)

      await db.table('invoices').insert({
        id: invoiceId,
        number: invoiceNumber,
        customer_id: booking.customerId,
        customer_name: `${customer.firstName} ${customer.lastName}`,
        booking_id: booking.id,
        subtotal,
        tax,
        total,
        status: 'paid',
        issue_date: issueDate.toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        paid_date: issueDate.toISOString().split('T')[0],
        notes: 'Serviços de turismo e viagens prestados em Angola.',
        created_at: ts,
        updated_at: ts,
      })

      await db.table('invoice_items').insert({
        id: randomUUID(),
        invoice_id: invoiceId,
        description: `${booking.productName} — Reserva ${booking.id.slice(0, 8).toUpperCase()}`,
        quantity: 1,
        unit_price: subtotal,
        total: subtotal,
      })

      invoiceCounter++
    }

    // Faturas em aberto (para reservas confirmed)
    const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').slice(0, 5)
    for (const booking of confirmedBookings) {
      const customer = customers.find((c) => c.id === booking.customerId)
      if (!customer) continue

      const subtotal = booking.totalPrice
      const tax = Math.round(subtotal * 0.14)
      const total = subtotal + tax
      const invoiceId = randomUUID()
      const invoiceNumber = `FT-ANG-2025-${String(invoiceCounter).padStart(3, '0')}`
      const issueDate = new Date()
      const dueDate = new Date(issueDate.getTime() + 30 * 86400000)

      await db.table('invoices').insert({
        id: invoiceId,
        number: invoiceNumber,
        customer_id: booking.customerId,
        customer_name: `${customer.firstName} ${customer.lastName}`,
        booking_id: booking.id,
        subtotal,
        tax,
        total,
        status: 'sent',
        issue_date: issueDate.toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        paid_date: null,
        notes: 'Pagamento esperado até à data indicada.',
        created_at: ts,
        updated_at: ts,
      })

      await db.table('invoice_items').insert({
        id: randomUUID(),
        invoice_id: invoiceId,
        description: `${booking.productName} — Reserva ${booking.id.slice(0, 8).toUpperCase()}`,
        quantity: 1,
        unit_price: subtotal,
        total: subtotal,
      })

      invoiceCounter++
    }

    // ─── COMISSÕES ──────────────────────────────────────────────────────────────
    const agentId = adminId || randomUUID()
    const commissionBookings = bookings.filter((b) => b.status === 'completed' || b.status === 'confirmed')

    for (let i = 0; i < Math.min(commissionBookings.length, 20); i++) {
      const booking = commissionBookings[i]
      const commissionRate = 0.1
      const commissionAmount = Math.round(booking.totalPrice * commissionRate)
      const createdDate = new Date(Date.now() - (commissionBookings.length - i) * 5 * 86400000)
      const isPaid = booking.status === 'completed'

      await db.table('commissions').insert({
        id: randomUUID(),
        agent_id: agentId,
        agent_name: 'Agência Centro Luanda',
        agent_type: 'internal',
        booking_id: booking.id,
        booking_value: booking.totalPrice,
        commission_rate: commissionRate,
        commission_amount: commissionAmount,
        status: isPaid ? 'paid' : 'pending',
        created_date: createdDate.toISOString().split('T')[0],
        paid_date: isPaid ? new Date(createdDate.getTime() + 15 * 86400000).toISOString().split('T')[0] : null,
        created_at: ts,
        updated_at: ts,
      })
    }

    // ─── CAMPANHAS ──────────────────────────────────────────────────────────────
    const campaignsData = [
      {
        name: 'Angola é Linda — Verão 2025',
        channel: 'social',
        reach: 85000,
        conversions: 342,
        cost: 4500,
        revenue: 28600,
        status: 'active',
        startDate: '2025-05-01',
        endDate: '2025-09-30',
      },
      {
        name: 'Descobre Angola — Email Marketing Q2',
        channel: 'email',
        reach: 12000,
        conversions: 156,
        cost: 800,
        revenue: 15200,
        status: 'active',
        startDate: '2025-04-01',
        endDate: '2025-06-30',
      },
      {
        name: 'Kalandula — A Maior Catarata de Angola',
        channel: 'social',
        reach: 42000,
        conversions: 89,
        cost: 2200,
        revenue: 7565,
        status: 'paused',
        startDate: '2025-03-15',
        endDate: '2025-07-15',
      },
      {
        name: 'Parceria TAAG — Fly & Tour Angola',
        channel: 'partnership',
        reach: 28000,
        conversions: 210,
        cost: 6500,
        revenue: 38000,
        status: 'active',
        startDate: '2025-01-15',
        endDate: '2025-12-31',
      },
      {
        name: 'Turismo de Aventura no Sul de Angola',
        channel: 'email',
        reach: 8500,
        conversions: 67,
        cost: 650,
        revenue: 12400,
        status: 'ended',
        startDate: '2025-02-01',
        endDate: '2025-04-30',
      },
    ]

    for (const campaign of campaignsData) {
      await db.table('campaigns').insert({
        id: randomUUID(),
        name: campaign.name,
        channel: campaign.channel,
        reach: campaign.reach,
        conversions: campaign.conversions,
        cost: campaign.cost,
        revenue: campaign.revenue,
        status: campaign.status,
        start_date: campaign.startDate,
        end_date: campaign.endDate,
        created_at: ts,
        updated_at: ts,
      })
    }
  }
}
