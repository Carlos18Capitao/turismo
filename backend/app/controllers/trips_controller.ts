import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import Trip from '#models/trip'
import User from '#models/user'
import { getPagination } from '#controllers/_utils'
import { normalizeTripDateFields, tripDatesRangeError } from '#utils/trip_calendar_date'
import { applyAutoTripStatusByCalendarDates } from '#utils/trip_status_auto'

function pruneUndefinedPayloadFields(payload: Record<string, unknown>) {
  for (const k of Object.keys(payload)) {
    if (payload[k] === undefined) delete payload[k]
  }
}

/** Só valida início/fim quando o pedido traz pelo menos uma dessas datas (evita 422 ao gravar rota com registos antigos mal lidos pelo ORM). */
function tripPatchDatesErrorIfAny(
  payload: Record<string, unknown>,
  trip: Trip
): string | null {
  const hasStart = Object.prototype.hasOwnProperty.call(payload, 'startDate')
  const hasEnd = Object.prototype.hasOwnProperty.call(payload, 'endDate')
  if (!hasStart && !hasEnd) return null

  const startSrc = hasStart ? payload.startDate : trip.startDate
  const endSrc = hasEnd ? payload.endDate : trip.endDate
  return tripDatesRangeError(startSrc, endSrc)
}

async function resolveSharedWithForCreate(
  visibility: string,
  rawIds: unknown,
  creatorId: string
): Promise<
  | { ok: true; sharedWithUserIds: string[]; sharedWithSummary: string | null }
  | { ok: false; message: string }
> {
  if (visibility !== 'shared') {
    return { ok: true, sharedWithUserIds: [], sharedWithSummary: null }
  }
  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    return {
      ok: false,
      message:
        'Ao escolher visibilidade «partilhado», indique pelo menos um utilizador (sharedWithUserIds).',
    }
  }
  const unique = [...new Set(rawIds.map((x) => String(x).trim()).filter(Boolean))]
  if (unique.length === 0) {
    return {
      ok: false,
      message: 'Lista de utilizadores para partilha inválida.',
    }
  }
  const recipients = await User.query()
    .whereIn('id', unique)
    .where('status', 'active')
    .select(['id', 'name'])

  if (recipients.length !== unique.length) {
    return {
      ok: false,
      message: 'Um ou mais utilizadores para partilha não existem ou não estão ativos.',
    }
  }
  if (recipients.some((r) => r.id === creatorId)) {
    return {
      ok: false,
      message: 'Não pode partilhar um roteiro consigo próprio.',
    }
  }
  return {
    ok: true,
    sharedWithUserIds: unique,
    sharedWithSummary: recipients.map((r) => r.name).join(', '),
  }
}

export default class TripsController {
  /** Pesquisa utilizadores ativos por nome (para partilhar roteiros). */
  async shareableUsers({ request, response, user }: HttpContext) {
    if (!user) return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })

    const q = String(request.input('q') ?? '').trim()
    if (q.length < 2) {
      return response.ok([])
    }

    const rows = await User.query()
      .where('status', 'active')
      .whereNot('id', user.id)
      .whereILike('name', `%${q}%`)
      .select(['id', 'name'])
      .orderBy('name', 'asc')
      .limit(25)

    return response.ok(rows)
  }

  /** Public portal catalog: roteiros públicos utilizáveis (não rascunho/cancelados). */
  async publicIndex(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()

    const todayKey = DateTime.now().setZone('Africa/Luanda').toISODate()
    const query = Trip.query()
      .where('visibility', 'public')
      .whereNotIn('status', ['cancelled', 'draft'])
      .preload('creator', (rel) => {
        rel.select(['id', 'name'])
      })

    if (todayKey) {
      query.where('endDate', '>=', todayKey)
    }

    if (q) {
      query.where((b) => {
        b.whereILike('name', `%${q}%`).orWhereILike('description', `%${q}%`)
      })
    }

    const result = await query.orderBy('updatedAt', 'desc').paginate(page, perPage)
    for (const trip of result.all()) {
      if (applyAutoTripStatusByCalendarDates(trip)) {
        await trip.save()
      }
    }
    return ctx.response.ok(result)
  }

  async myShow({ params, response, user }: HttpContext) {
    if (!user) return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })

    const trip = await Trip.query()
      .where('id', params.id)
      .where((w) => {
        w.where('createdBy', user.id).orWhere((sub) => {
          sub
            .where('visibility', 'shared')
            .whereRaw('shared_with_user_ids::jsonb @> ?::jsonb', [JSON.stringify([user.id])])
        })
      })
      .first()
    if (!trip) return response.notFound({ code: 'NOT_FOUND', message: 'Trip not found' })

    if (applyAutoTripStatusByCalendarDates(trip)) {
      await trip.save()
    }
    return response.ok(trip)
  }

  async myUpdate({ params, request, response, user }: HttpContext) {
    if (!user) return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })

    const trip = await Trip.query().where('id', params.id).andWhere('createdBy', user.id).first()
    if (!trip) return response.notFound({ code: 'NOT_FOUND', message: 'Trip not found' })

    const payload = request.only([
      'name',
      'description',
      'status',
      'route',
      'itinerary',
      'startDate',
      'endDate',
      'totalBudget',
      'estimatedCost',
      'currency',
      'travelers',
      'tags',
      'coverImage',
    ]) as Record<string, unknown>

    pruneUndefinedPayloadFields(payload)
    normalizeTripDateFields(payload)

    const dateErrMy = tripPatchDatesErrorIfAny(payload, trip)
    if (dateErrMy) {
      return response.unprocessableEntity({ code: 'VALIDATION_ERROR', message: dateErrMy })
    }

    Object.assign(trip, payload)
    if (payload.travelers !== undefined) trip.travelers = Number(payload.travelers)
    if (payload.estimatedCost !== undefined) trip.estimatedCost = Number(payload.estimatedCost)

    applyAutoTripStatusByCalendarDates(trip)
    await trip.save()
    return response.ok(trip)
  }

  async myIndex(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const status = String(ctx.request.input('status') ?? '').trim()

    const user = ctx.user
    if (!user) {
      return ctx.response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    const query = Trip.query().where((w) => {
      w.where('createdBy', user.id).orWhere((sub) => {
        sub
          .where('visibility', 'shared')
          .whereRaw('shared_with_user_ids::jsonb @> ?::jsonb', [JSON.stringify([user.id])])
      })
    })
    if (status) query.where('status', status)
    if (q) {
      query.where((b) => {
        b.whereILike('name', `%${q}%`).orWhereILike('description', `%${q}%`)
      })
    }

    const result = await query.paginate(page, perPage)
    for (const trip of result.all()) {
      if (applyAutoTripStatusByCalendarDates(trip)) {
        await trip.save()
      }
    }
    return ctx.response.ok(result)
  }

  async myStore({ request, response, user }: HttpContext) {
    const payload = request.only([
      'name',
      'description',
      'visibility',
      'status',
      'route',
      'itinerary',
      'startDate',
      'endDate',
      'totalBudget',
      'estimatedCost',
      'currency',
      'travelers',
      'tags',
      'coverImage',
      'sharedWithUserIds',
    ]) as Record<string, unknown>

    pruneUndefinedPayloadFields(payload)
    normalizeTripDateFields(payload)

    if (!payload.name || !payload.startDate || !payload.endDate) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'name, startDate, endDate are required',
      })
    }

    const dateErr = tripDatesRangeError(payload.startDate, payload.endDate)
    if (dateErr) {
      return response.unprocessableEntity({ code: 'VALIDATION_ERROR', message: dateErr })
    }

    if (!user) return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })

    const visibility = String(payload.visibility ?? 'private')
    const resolved = await resolveSharedWithForCreate(visibility, payload.sharedWithUserIds, user.id)
    if (!resolved.ok) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: resolved.message,
      })
    }

    delete payload.sharedWithUserIds

    const trip = await Trip.create({
      ...(payload as object),
      createdBy: user.id,
      createdByName: user.name,
      route: (payload.route ?? {}) as Record<string, unknown>,
      itinerary: (payload.itinerary ?? []) as unknown[],
      tags: (payload.tags ?? []) as string[],
      status: String(payload.status ?? 'draft'),
      visibility,
      sharedWithUserIds: resolved.sharedWithUserIds,
      sharedWithSummary: resolved.sharedWithSummary,
      travelers: Number(payload.travelers ?? 1),
      estimatedCost: Number(payload.estimatedCost ?? 0),
      currency: String(payload.currency ?? 'EUR'),
    } as Parameters<typeof Trip.create>[0])

    if (applyAutoTripStatusByCalendarDates(trip)) {
      await trip.save()
    }
    return response.created(trip)
  }

  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const status = String(ctx.request.input('status') ?? '').trim()

    const query = Trip.query()
    if (status) query.where('status', status)
    if (q) query.whereILike('name', `%${q}%`).orWhereILike('description', `%${q}%`)

    const result = await query.paginate(page, perPage)
    for (const trip of result.all()) {
      if (applyAutoTripStatusByCalendarDates(trip)) {
        await trip.save()
      }
    }
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const trip = await Trip.find(params.id)
    if (!trip) return response.notFound({ code: 'NOT_FOUND', message: 'Trip not found' })

    if (applyAutoTripStatusByCalendarDates(trip)) {
      await trip.save()
    }
    return response.ok(trip)
  }

  async store({ request, response, user }: HttpContext) {
    const payload = request.only([
      'name',
      'description',
      'visibility',
      'status',
      'route',
      'itinerary',
      'startDate',
      'endDate',
      'totalBudget',
      'estimatedCost',
      'currency',
      'travelers',
      'tags',
      'coverImage',
      'sharedWithUserIds',
    ]) as Record<string, unknown>

    pruneUndefinedPayloadFields(payload)
    normalizeTripDateFields(payload)

    if (!payload.name || !payload.startDate || !payload.endDate) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'name, startDate, endDate are required',
      })
    }

    const dateErrStore = tripDatesRangeError(payload.startDate, payload.endDate)
    if (dateErrStore) {
      return response.unprocessableEntity({ code: 'VALIDATION_ERROR', message: dateErrStore })
    }

    if (!user) return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })

    const visibility = String(payload.visibility ?? 'private')
    const resolved = await resolveSharedWithForCreate(visibility, payload.sharedWithUserIds, user.id)
    if (!resolved.ok) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: resolved.message,
      })
    }
    delete payload.sharedWithUserIds

    const trip = await Trip.create({
      ...(payload as object),
      createdBy: user.id,
      createdByName: user.name,
      route: (payload.route ?? {}) as Record<string, unknown>,
      itinerary: (payload.itinerary ?? []) as unknown[],
      tags: (payload.tags ?? []) as string[],
      status: String(payload.status ?? 'draft'),
      visibility,
      sharedWithUserIds: resolved.sharedWithUserIds,
      sharedWithSummary: resolved.sharedWithSummary,
      travelers: Number(payload.travelers ?? 1),
      estimatedCost: Number(payload.estimatedCost ?? 0),
      currency: String(payload.currency ?? 'EUR'),
    } as Parameters<typeof Trip.create>[0])

    if (applyAutoTripStatusByCalendarDates(trip)) {
      await trip.save()
    }
    return response.created(trip)
  }

  async update({ params, request, response }: HttpContext) {
    const trip = await Trip.find(params.id)
    if (!trip) return response.notFound({ code: 'NOT_FOUND', message: 'Trip not found' })

    const payload = request.only([
      'name',
      'description',
      'status',
      'route',
      'itinerary',
      'startDate',
      'endDate',
      'totalBudget',
      'estimatedCost',
      'currency',
      'travelers',
      'tags',
      'coverImage',
    ]) as Record<string, unknown>

    pruneUndefinedPayloadFields(payload)
    normalizeTripDateFields(payload)

    const dateErrAdmin = tripPatchDatesErrorIfAny(payload, trip)
    if (dateErrAdmin) {
      return response.unprocessableEntity({ code: 'VALIDATION_ERROR', message: dateErrAdmin })
    }

    Object.assign(trip, payload)
    if (payload.travelers !== undefined) trip.travelers = Number(payload.travelers)
    if (payload.estimatedCost !== undefined) trip.estimatedCost = Number(payload.estimatedCost)

    applyAutoTripStatusByCalendarDates(trip)
    await trip.save()
    return response.ok(trip)
  }

  async destroy({ params, response }: HttpContext) {
    const trip = await Trip.find(params.id)
    if (!trip) return response.notFound({ code: 'NOT_FOUND', message: 'Trip not found' })
    await trip.delete()
    return response.noContent()
  }
}
