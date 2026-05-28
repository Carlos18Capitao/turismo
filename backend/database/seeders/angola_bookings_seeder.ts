import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { randomUUID } from 'node:crypto'
import Booking from '#models/booking'
import BookingTraveler from '#models/booking_traveler'
import BookingExtra from '#models/booking_extra'
import Payment from '#models/payment'
import { DateTime } from 'luxon'
import type { ProductSeed } from './angola_products_seeder.js'
import type { CustomerSeed } from './angola_customers_seeder.js'

export type BookingSeed = { id: string; totalPrice: number; status: string; productId: string; customerId: string; productName: string }

export default class AngolaBookingsSeeder extends BaseSeeder {
  async run(): Promise<void> {
    await this.createBookings([], [])
  }

  async createBookings(products: ProductSeed[], customers: CustomerSeed[]): Promise<BookingSeed[]> {
    if (!products.length || !customers.length) return []

    // Mapeamento produto por nome para acesso fácil
    const byName = (name: string) => products.find((p) => p.name.startsWith(name))

    // Especificações de reservas (40 reservas)
    const specs: Array<{
      productName: string
      customerIdx: number
      checkIn: string
      checkOut: string
      quantity: number
      status: 'confirmed' | 'completed' | 'pending' | 'cancelled'
      paymentMethod: string
      extras?: Array<{ name: string; description: string; price: number; quantity: number }>
    }> = [
      // ─── COMPLETED (12) ──────────────────────────────────────────────────────
      { productName: 'Cataratas de Kalandula', customerIdx: 0, checkIn: '2025-01-15', checkOut: '2025-01-15', quantity: 2, status: 'completed', paymentMethod: 'bank_transfer', extras: [{ name: 'Seguro de Viagem', description: 'Cobertura completa de saúde e acidentes', price: 25, quantity: 2 }] },
      { productName: 'Safari no Parque Nacional do Quiçama', customerIdx: 1, checkIn: '2025-01-20', checkOut: '2025-01-20', quantity: 1, status: 'completed', paymentMethod: 'credit_card' },
      { productName: 'Epic Sana Luanda', customerIdx: 2, checkIn: '2025-01-22', checkOut: '2025-01-25', quantity: 1, status: 'completed', paymentMethod: 'bank_transfer', extras: [{ name: 'Transfer Aeroporto', description: 'Serviço de transfer privado', price: 45, quantity: 1 }] },
      { productName: 'Luanda City Tour', customerIdx: 3, checkIn: '2025-02-05', checkOut: '2025-02-07', quantity: 2, status: 'completed', paymentMethod: 'credit_card', extras: [{ name: 'Seguro de Viagem', description: 'Cobertura completa de saúde', price: 25, quantity: 2 }, { name: 'Guia Privado', description: 'Guia exclusivo para o grupo', price: 80, quantity: 1 }] },
      { productName: 'Luanda', customerIdx: 4, checkIn: '2025-02-10', checkOut: '2025-02-10', quantity: 2, status: 'completed', paymentMethod: 'bank_transfer' },
      { productName: 'Angola Selvagem', customerIdx: 5, checkIn: '2025-02-18', checkOut: '2025-02-22', quantity: 2, status: 'completed', paymentMethod: 'credit_card', extras: [{ name: 'Fotografia Profissional', description: 'Fotógrafo de safari incluso', price: 150, quantity: 1 }] },
      { productName: 'Hotel Trópico Luanda', customerIdx: 0, checkIn: '2025-03-01', checkOut: '2025-03-04', quantity: 1, status: 'completed', paymentMethod: 'bank_transfer' },
      { productName: 'Luanda — Lubango (TAAG)', customerIdx: 1, checkIn: '2025-03-10', checkOut: '2025-03-10', quantity: 2, status: 'completed', paymentMethod: 'credit_card' },
      { productName: 'Fenda da Tundavala', customerIdx: 6, checkIn: '2025-03-15', checkOut: '2025-03-15', quantity: 3, status: 'completed', paymentMethod: 'bank_transfer' },
      { productName: 'Museu Nacional de Antropologia', customerIdx: 2, checkIn: '2025-03-22', checkOut: '2025-03-22', quantity: 4, status: 'completed', paymentMethod: 'credit_card' },
      { productName: 'Luanda — Huambo (TAAG)', customerIdx: 8, checkIn: '2025-04-05', checkOut: '2025-04-05', quantity: 1, status: 'completed', paymentMethod: 'bank_transfer' },
      { productName: 'Real Atlantida Hotel', customerIdx: 3, checkIn: '2025-04-10', checkOut: '2025-04-12', quantity: 1, status: 'completed', paymentMethod: 'credit_card' },

      // ─── CONFIRMED (20) ──────────────────────────────────────────────────────
      { productName: 'Sul de Angola', customerIdx: 29, checkIn: '2025-07-14', checkOut: '2025-07-20', quantity: 2, status: 'confirmed', paymentMethod: 'bank_transfer', extras: [{ name: 'Seguro Premium', description: 'Cobertura premium de saúde e acidentes', price: 45, quantity: 2 }] },
      { productName: 'Epic Sana Luanda', customerIdx: 0, checkIn: '2025-07-20', checkOut: '2025-07-23', quantity: 1, status: 'confirmed', paymentMethod: 'credit_card', extras: [{ name: 'Upgrade de Suite', description: 'Upgrade para suite panorâmica', price: 120, quantity: 1 }] },
      { productName: 'Cataratas de Kalandula', customerIdx: 4, checkIn: '2025-07-25', checkOut: '2025-07-25', quantity: 3, status: 'confirmed', paymentMethod: 'bank_transfer' },
      { productName: 'Circuito Cultural', customerIdx: 1, checkIn: '2025-08-01', checkOut: '2025-08-10', quantity: 2, status: 'confirmed', paymentMethod: 'bank_transfer', extras: [{ name: 'Seguro de Viagem', description: 'Cobertura completa', price: 35, quantity: 2 }] },
      { productName: 'Luanda — Cabinda (TAAG)', customerIdx: 9, checkIn: '2025-08-05', checkOut: '2025-08-05', quantity: 1, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Safari no Parque Nacional do Quiçama', customerIdx: 2, checkIn: '2025-08-12', checkOut: '2025-08-12', quantity: 2, status: 'confirmed', paymentMethod: 'bank_transfer' },
      { productName: 'Hotel Diamante', customerIdx: 5, checkIn: '2025-08-15', checkOut: '2025-08-18', quantity: 1, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Angola Selvagem', customerIdx: 27, checkIn: '2025-08-20', checkOut: '2025-08-24', quantity: 1, status: 'confirmed', paymentMethod: 'bank_transfer' },
      { productName: 'Pedras Negras de Pungo Andongo', customerIdx: 3, checkIn: '2025-08-28', checkOut: '2025-08-28', quantity: 2, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Hotel Turismo de Lubango', customerIdx: 7, checkIn: '2025-09-01', checkOut: '2025-09-03', quantity: 2, status: 'confirmed', paymentMethod: 'bank_transfer', extras: [{ name: 'Pequeno-almoço Reforçado', description: 'Buffet completo de manhã', price: 20, quantity: 2 }] },
      { productName: 'Luanda — Malanje (TAAG)', customerIdx: 6, checkIn: '2025-09-05', checkOut: '2025-09-05', quantity: 2, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Serra da Leba', customerIdx: 1, checkIn: '2025-09-10', checkOut: '2025-09-10', quantity: 4, status: 'confirmed', paymentMethod: 'bank_transfer' },
      { productName: 'Cascata de Lucala', customerIdx: 0, checkIn: '2025-09-15', checkOut: '2025-09-15', quantity: 2, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Hotel Trópico Luanda', customerIdx: 2, checkIn: '2025-09-20', checkOut: '2025-09-24', quantity: 1, status: 'confirmed', paymentMethod: 'bank_transfer' },
      { productName: 'Ilha de Luanda', customerIdx: 10, checkIn: '2025-10-01', checkOut: '2025-10-01', quantity: 2, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Luanda City Tour', customerIdx: 26, checkIn: '2025-10-10', checkOut: '2025-10-12', quantity: 1, status: 'confirmed', paymentMethod: 'bank_transfer', extras: [{ name: 'Transfer Aeroporto', description: 'Transfer privado ida e volta', price: 45, quantity: 1 }] },
      { productName: 'Epic Sana Luanda', customerIdx: 24, checkIn: '2025-10-15', checkOut: '2025-10-18', quantity: 1, status: 'confirmed', paymentMethod: 'credit_card' },
      { productName: 'Parque Nacional do Bicuar', customerIdx: 4, checkIn: '2025-11-01', checkOut: '2025-11-02', quantity: 2, status: 'confirmed', paymentMethod: 'bank_transfer' },
      { productName: 'Praia do Bispo', customerIdx: 14, checkIn: '2025-11-15', checkOut: '2025-11-15', quantity: 3, status: 'confirmed', paymentMethod: 'credit_card' },

      // ─── PENDING (5) ─────────────────────────────────────────────────────────
      { productName: 'Sul de Angola', customerIdx: 28, checkIn: '2025-12-05', checkOut: '2025-12-11', quantity: 2, status: 'pending', paymentMethod: 'bank_transfer' },
      { productName: 'Cataratas de Kalandula', customerIdx: 15, checkIn: '2025-12-10', checkOut: '2025-12-10', quantity: 1, status: 'pending', paymentMethod: 'credit_card' },
      { productName: 'Luanda — Lubango (TAAG)', customerIdx: 18, checkIn: '2025-12-15', checkOut: '2025-12-15', quantity: 1, status: 'pending', paymentMethod: 'bank_transfer' },
      { productName: 'Hotel Diamante', customerIdx: 19, checkIn: '2025-12-20', checkOut: '2025-12-23', quantity: 1, status: 'pending', paymentMethod: 'credit_card' },
      { productName: 'Circuito Cultural', customerIdx: 25, checkIn: '2025-12-27', checkOut: '2026-01-05', quantity: 2, status: 'pending', paymentMethod: 'bank_transfer' },

      // ─── CANCELLED (3) ───────────────────────────────────────────────────────
      { productName: 'Angola Selvagem', customerIdx: 20, checkIn: '2025-05-01', checkOut: '2025-05-05', quantity: 1, status: 'cancelled', paymentMethod: 'credit_card' },
      { productName: 'Epic Sana Luanda', customerIdx: 22, checkIn: '2025-06-15', checkOut: '2025-06-17', quantity: 1, status: 'cancelled', paymentMethod: 'bank_transfer' },
      { productName: 'Luanda — Cabinda (TAAG)', customerIdx: 30 % customers.length, checkIn: '2025-07-01', checkOut: '2025-07-01', quantity: 2, status: 'cancelled', paymentMethod: 'credit_card' },
    ]

    const created: BookingSeed[] = []
    let counter = 1

    for (const spec of specs) {
      const product = byName(spec.productName)
      const customer = customers[Math.min(spec.customerIdx, customers.length - 1)]
      if (!product || !customer) continue

      const checkIn = DateTime.fromISO(spec.checkIn)
      const checkOut = DateTime.fromISO(spec.checkOut)
      const nights = Math.max(1, checkOut.diff(checkIn, 'days').days)
      const basePrice = product.type === 'hotel'
        ? Math.round(product.price * nights * spec.quantity)
        : Math.round(product.price * spec.quantity)

      const extrasTotal = spec.extras
        ? spec.extras.reduce((sum, e) => sum + e.price * e.quantity, 0)
        : 0
      const totalPrice = basePrice + extrasTotal

      const bookingNumber = `ANG-2025-${String(counter).padStart(3, '0')}`
      const confirmationCode = `AO${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`
      counter++

      const booking = await Booking.create({
        bookingNumber,
        confirmationCode,
        productId: product.id,
        productName: product.name,
        productType: product.type,
        variantId: null,
        variantName: null,
        checkIn,
        checkOut,
        quantity: spec.quantity,
        basePrice,
        extrasTotal,
        totalPrice,
        status: spec.status,
        notes: null,
        userId: null,
      })

      created.push({ id: booking.id, totalPrice, status: spec.status, productId: product.id, customerId: customer.id, productName: product.name })

      // Viajantes (usar dados do cliente)
      await BookingTraveler.create({
        bookingId: booking.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: '+244 900 000 000',
        dateOfBirth: DateTime.fromISO('1985-06-15'),
        documentType: 'passport',
        documentNumber: `AO${String(Math.floor(Math.random() * 900000 + 100000))}`,
        nationality: 'Angola',
      })

      if (spec.quantity >= 2) {
        await BookingTraveler.create({
          bookingId: booking.id,
          firstName: ['Manuel', 'Ana', 'Carlos', 'Sofia', 'João'][counter % 5],
          lastName: customer.lastName,
          email: `acompanhante${counter}@email.ao`,
          phone: '+244 911 000 000',
          dateOfBirth: DateTime.fromISO('1988-09-20'),
          documentType: 'passport',
          documentNumber: `AO${String(Math.floor(Math.random() * 900000 + 100000))}`,
          nationality: 'Angola',
        })
      }

      // Extras da reserva
      if (spec.extras) {
        for (const extra of spec.extras) {
          await BookingExtra.create({
            bookingId: booking.id,
            name: extra.name,
            description: extra.description,
            price: extra.price,
            quantity: extra.quantity,
          })
        }
      }

      // Pagamento
      const paymentStatus =
        spec.status === 'completed' ? 'paid'
        : spec.status === 'confirmed' ? (Math.random() > 0.3 ? 'paid' : 'pending')
        : 'pending'

      await Payment.create({
        bookingId: booking.id,
        method: spec.paymentMethod,
        amount: totalPrice,
        status: paymentStatus,
        transactionId: paymentStatus === 'paid' ? `TXN${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}` : null,
        processedAt: paymentStatus === 'paid' ? DateTime.fromISO(spec.checkIn).minus({ days: Math.floor(Math.random() * 30 + 1) }) : null,
      })
    }

    return created
  }
}
