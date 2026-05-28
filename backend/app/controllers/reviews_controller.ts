import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import Customer from '#models/customer'
import Booking from '#models/booking'
import CustomerFeedback from '#models/customer_feedback'
import Trip from '#models/trip'

function bookingEligibleForReview(booking: Booking): boolean {
  if (!booking.userId) return false
  if (booking.status === 'cancelled' || booking.status === 'pending') return false
  if (booking.status === 'completed') return true
  const today = DateTime.utc().startOf('day')
  const checkout = booking.checkOut.startOf('day')
  return today > checkout
}

async function refreshCustomerAverageRating(customerId: string) {
  const row = await db
    .from('customer_feedback')
    .where('customer_id', customerId)
    .avg('rating as avg')
    .first()
  const avg = row?.avg != null ? Math.round(Number(row.avg) * 100) / 100 : 0
  await Customer.query().where('id', customerId).update({ averageRating: avg })
}

export default class ReviewsController {
  /**
   * Portal: list bookings awaiting review + submitted feedback for the logged-in client.
   */
  async myIndex({ response, user }: HttpContext) {
    if (!user) {
      return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    const customer = await Customer.query().where('userId', user.id).first()
    if (!customer) {
      return response.ok({
        awaiting: [],
        submitted: [],
        stats: {
          submittedCount: 0,
          pendingCount: 0,
          averageRating: null as number | null,
        },
        profileIncomplete: true,
      })
    }

    const bookings = await Booking.query().where('userId', user.id)
    const feedbackRows = await CustomerFeedback.query()
      .where('customerId', customer.id)
      .whereNotNull('bookingId')
      .orderBy('date', 'desc')

    const reviewedIds = new Set(
      feedbackRows.map((f) => f.bookingId).filter((id): id is string => Boolean(id))
    )

    const awaitingBookings = bookings
      .filter((b) => bookingEligibleForReview(b) && !reviewedIds.has(b.id))
      .sort((a, b) => b.checkOut.toMillis() - a.checkOut.toMillis())

    const bookingIds = feedbackRows
      .map((f) => f.bookingId)
      .filter((id): id is string => Boolean(id))
    const bookingsForSubmitted =
      bookingIds.length > 0
        ? await Booking.query().whereIn('id', bookingIds)
        : []
    const bookingMap = new Map(bookingsForSubmitted.map((b) => [b.id, b]))

    const productIds = [
      ...new Set([
        ...awaitingBookings.map((b) => b.productId),
        ...bookingsForSubmitted.map((b) => b.productId),
      ]),
    ]

    const tripDestinationByProductId = new Map<string, string>()
    if (productIds.length > 0) {
      const trips = await Trip.query().whereIn('id', productIds)
      for (const t of trips) {
        tripDestinationByProductId.set(t.id, t.name)
      }
    }

    const awaiting = awaitingBookings.map((b) => ({
      bookingId: b.id,
      productName: b.productName,
      productType: b.productType,
      destination: tripDestinationByProductId.get(b.productId) ?? null,
      completedDate: b.checkOut.toISODate(),
    }))

    const submitted = feedbackRows.map((fb) => {
      const b = fb.bookingId ? bookingMap.get(fb.bookingId) : undefined
      const productId = b?.productId
      return {
        id: fb.id,
        bookingId: fb.bookingId,
        productName: fb.productName ?? b?.productName ?? 'Serviço',
        destination:
          productId != null ? (tripDestinationByProductId.get(productId) ?? null) : null,
        rating: fb.rating,
        comment: fb.comment,
        createdAt: fb.date.toISO(),
      }
    })

    const ratings = feedbackRows.map((f) => f.rating)
    const averageRating =
      ratings.length > 0
        ? Math.round((ratings.reduce((a, r) => a + r, 0) / ratings.length) * 10) / 10
        : null

    return response.ok({
      awaiting,
      submitted,
      stats: {
        submittedCount: submitted.length,
        pendingCount: awaiting.length,
        averageRating,
      },
    })
  }

  /**
   * Portal: submit a review for a completed booking.
   */
  async myStore({ request, response, user }: HttpContext) {
    if (!user) {
      return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    const customer = await Customer.query().where('userId', user.id).first()
    if (!customer) {
      return response.unprocessableEntity({
        code: 'PROFILE_INCOMPLETE',
        message:
          'Não existe perfil de cliente associado à sua conta. Contacte o suporte ou registe-se através do portal.',
      })
    }

    const bookingId = String(request.input('bookingId') ?? '').trim()
    const rating = Number(request.input('rating'))
    const commentRaw = request.input('comment')
    const comment = commentRaw != null ? String(commentRaw).trim() : ''

    if (!bookingId) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'bookingId is required',
      })
    }

    if (!Number.isFinite(rating) || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'rating must be an integer between 1 and 5',
      })
    }

    const booking = await Booking.query().where('id', bookingId).where('userId', user.id).first()
    if (!booking) {
      return response.notFound({ code: 'NOT_FOUND', message: 'Booking not found' })
    }

    if (!bookingEligibleForReview(booking)) {
      return response.unprocessableEntity({
        code: 'NOT_REVIEWABLE',
        message: 'Esta reserva ainda não pode ser avaliada.',
      })
    }

    const existing = await CustomerFeedback.query()
      .where('customerId', customer.id)
      .where('bookingId', booking.id)
      .first()

    if (existing) {
      return response.conflict({
        code: 'ALREADY_REVIEWED',
        message: 'Já submeteu uma avaliação para esta reserva.',
      })
    }

    const title =
      booking.productName.length > 200
        ? `${booking.productName.slice(0, 197)}...`
        : booking.productName

    await db.transaction(async (trx) => {
      await CustomerFeedback.create(
        {
          customerId: customer.id,
          bookingId: booking.id,
          rating,
          title,
          comment: comment.length > 0 ? comment : '',
          date: DateTime.utc(),
          productName: booking.productName,
          response: null,
          responseDate: null,
        },
        { client: trx }
      )
      await refreshCustomerAverageRating(customer.id)
    })

    return response.created({ ok: true })
  }
}
