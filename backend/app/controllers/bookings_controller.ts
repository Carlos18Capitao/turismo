import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import Trip from '#models/trip'
import Booking from '#models/booking'
import BookingTraveler from '#models/booking_traveler'
import BookingExtra from '#models/booking_extra'
import Payment from '#models/payment'
import { getPagination } from '#controllers/_utils'

function randomCode(len: number) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function generateBookingNumber() {
  const prefix = 'BK'
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${prefix}${timestamp}${random}`
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

function parseDateRequired(input: unknown): DateTime | null {
  if (!input) return null
  const s = String(input)
  const dt = DateTime.fromISO(s, { zone: 'utc' })
  return dt.isValid ? dt.startOf('day') : null
}

async function canManageAllBookings(user: any): Promise<boolean> {
  if (!user) return false
  await user.load('roles', (rolesQuery: any) => {
    rolesQuery.preload('permissions', (permissionsQuery: any) => {
      permissionsQuery.where('code', 'manage_all_bookings')
    })
  })
  return user.roles.some((r: any) =>
    (r.permissions ?? []).some((p: any) => p.code === 'manage_all_bookings')
  )
}

export default class BookingsController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const status = String(ctx.request.input('status') ?? '').trim()
    const q = String(ctx.request.input('q') ?? '').trim()

    const query = Booking.query()
    // By default, non-admin users only see their own bookings.
    const user = ctx.user
    if (user) {
      const canViewAll = await canManageAllBookings(user)
      if (!canViewAll) {
        query.where('userId', user.id)
      }
    }
    if (status) query.where('status', status)
    if (q) query.whereILike('bookingNumber', `%${q}%`).orWhereILike('productName', `%${q}%`)

    const result = await query
      .preload('product', (productQuery) => {
        productQuery.select('id', 'location')
      })
      .paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const booking = await Booking.query()
      .where('id', params.id)
      .preload('travelers')
      .preload('extras')
      .preload('payment')
      .preload('product', (productQuery) => {
        productQuery.select('id', 'location')
      })
      .first()
    if (!booking) return response.notFound({ code: 'NOT_FOUND', message: 'Booking not found' })
    return response.ok(booking)
  }

  async store({ request, response, user }: HttpContext) {
    const payload = request.only([
      'productId',
      'productName',
      'productType',
      'variantId',
      'variantName',
      'travelers',
      'extras',
      'checkIn',
      'checkOut',
      'quantity',
      'basePrice',
      'extrasTotal',
      'totalPrice',
      'payment',
      'notes',
    ])

    if (!payload.productId || !payload.productName || !payload.productType) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'productId, productName, productType are required',
      })
    }

    const checkIn = parseDateRequired(payload.checkIn)
    const checkOut = parseDateRequired(payload.checkOut)
    if (!checkIn || !checkOut) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'checkIn and checkOut must be valid ISO dates (YYYY-MM-DD)',
      })
    }
    if (checkOut.toMillis() < checkIn.toMillis()) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'checkOut must be on/after checkIn',
      })
    }

    const quantity = Math.max(1, Number(payload.quantity ?? 1))
    const basePrice = Number(payload.basePrice ?? 0)
    const extrasTotal = Number(payload.extrasTotal ?? 0)
    const totalPrice = Number(payload.totalPrice ?? basePrice * quantity + extrasTotal)

    const travelers = asArray<any>(payload.travelers)
    if (travelers.length !== quantity) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'travelers must have the same length as quantity',
      })
    }
    for (const t of travelers) {
      if (!t?.firstName || !t?.lastName || !t?.email) {
        return response.unprocessableEntity({
          code: 'VALIDATION_ERROR',
          message: 'each traveler must include firstName, lastName, email',
        })
      }
      if (
        !t?.phone ||
        !t?.dateOfBirth ||
        !t?.documentType ||
        !t?.documentNumber ||
        !t?.nationality
      ) {
        return response.unprocessableEntity({
          code: 'VALIDATION_ERROR',
          message:
            'each traveler must include phone, dateOfBirth, documentType, documentNumber, nationality',
        })
      }
    }

    const tripForProduct = await Trip.query().where('id', String(payload.productId)).first()
    if (tripForProduct && user?.id && tripForProduct.createdBy === user.id) {
      return response.forbidden({
        code: 'FORBIDDEN',
        message: 'Não pode reservar o seu próprio roteiro público.',
      })
    }

    const extras = asArray<any>(payload.extras)
    const paymentIn = (payload as any).payment ?? null
    if (!paymentIn?.method) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'payment.method is required',
      })
    }

    const paymentStatus = String(paymentIn.status ?? 'pending')
    const bookingStatus = paymentStatus === 'paid' ? 'confirmed' : 'pending'

    const created = await db.transaction(async (trx) => {
      const booking = await Booking.create(
        {
          userId: user?.id ?? null,
          productId: String(payload.productId),
          productName: String(payload.productName),
          productType: String(payload.productType),
          variantId: payload.variantId ? String(payload.variantId) : null,
          variantName: payload.variantName ? String(payload.variantName) : null,
          checkIn,
          checkOut,
          quantity,
          basePrice,
          extrasTotal,
          totalPrice,
          notes: payload.notes ? String(payload.notes) : null,
          bookingNumber: generateBookingNumber(),
          confirmationCode: randomCode(8),
          status: bookingStatus,
        },
        { client: trx }
      )

      const travelerRows = travelers.map((t) => ({
        bookingId: booking.id,
        firstName: String(t.firstName),
        lastName: String(t.lastName),
        email: String(t.email),
        phone: String(t.phone),
        dateOfBirth: String(t.dateOfBirth),
        documentType: String(t.documentType),
        documentNumber: String(t.documentNumber),
        nationality: String(t.nationality),
      }))
      if (travelerRows.length)
        await BookingTraveler.createMany(travelerRows as any, { client: trx })

      const extrasRows = extras.map((e) => ({
        bookingId: booking.id,
        name: String(e.name),
        description: String(e.description ?? ''),
        price: Number(e.price ?? 0),
        quantity: Math.max(1, Number(e.quantity ?? 1)),
      }))
      if (extrasRows.length) await BookingExtra.createMany(extrasRows as any, { client: trx })

      const processedAt = paymentIn.processedAt
        ? DateTime.fromISO(String(paymentIn.processedAt))
        : null
      await Payment.create(
        {
          bookingId: booking.id,
          method: String(paymentIn.method),
          amount: Number(paymentIn.amount ?? totalPrice),
          status: paymentStatus,
          transactionId: paymentIn.transactionId ? String(paymentIn.transactionId) : null,
          processedAt: processedAt && processedAt.isValid ? processedAt : null,
        },
        { client: trx }
      )

      booking.useTransaction(trx)
      await booking.load('travelers')
      await booking.load('extras')
      await booking.load('payment')
      return booking
    })

    return response.created(created)
  }

  async update({ params, request, response }: HttpContext) {
    const booking = await Booking.find(params.id)
    if (!booking) return response.notFound({ code: 'NOT_FOUND', message: 'Booking not found' })

    const user = (request as any).ctx?.user ?? (request as any).context?.user
    if (user) {
      const canAll = await canManageAllBookings(user)
      if (!canAll && booking.userId && booking.userId !== user.id) {
        return response.forbidden({ code: 'FORBIDDEN', message: 'Cannot modify this booking' })
      }
    }

    const payload = request.only([
      'checkIn',
      'checkOut',
      'quantity',
      'basePrice',
      'extrasTotal',
      'totalPrice',
      'notes',
    ])

    if (payload.checkIn !== undefined) {
      const dt = parseDateRequired(payload.checkIn)
      if (!dt) {
        return response.unprocessableEntity({
          code: 'VALIDATION_ERROR',
          message: 'checkIn must be a valid ISO date (YYYY-MM-DD)',
        })
      }
      booking.checkIn = dt
    }
    if (payload.checkOut !== undefined) {
      const dt = parseDateRequired(payload.checkOut)
      if (!dt) {
        return response.unprocessableEntity({
          code: 'VALIDATION_ERROR',
          message: 'checkOut must be a valid ISO date (YYYY-MM-DD)',
        })
      }
      booking.checkOut = dt
    }

    if (payload.notes !== undefined) booking.notes = payload.notes ? String(payload.notes) : null
    if (payload.quantity !== undefined) booking.quantity = Number(payload.quantity)
    if (payload.basePrice !== undefined) booking.basePrice = Number(payload.basePrice)
    if (payload.extrasTotal !== undefined) booking.extrasTotal = Number(payload.extrasTotal)
    if (payload.totalPrice !== undefined) booking.totalPrice = Number(payload.totalPrice)
    await booking.save()
    return response.ok(booking)
  }

  async payment({ params, response }: HttpContext) {
    // MVP: payments table exists; logic can be expanded
    return response.ok({ bookingId: params.id, status: 'accepted' })
  }

  async cancel({ params, response, user }: HttpContext) {
    const booking = await Booking.find(params.id)
    if (!booking) return response.notFound({ code: 'NOT_FOUND', message: 'Booking not found' })

    if (user) {
      const canAll = await canManageAllBookings(user)
      if (!canAll && booking.userId && booking.userId !== user.id) {
        return response.forbidden({ code: 'FORBIDDEN', message: 'Cannot cancel this booking' })
      }
    }

    booking.status = 'cancelled'
    await booking.save()
    return response.ok(booking)
  }
}
