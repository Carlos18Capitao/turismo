import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import db from '@adonisjs/lucid/services/db'
import Customer from '#models/customer'
import User from '#models/user'
import Role from '#models/role'
import { getPagination } from '#controllers/_utils'
import { DateTime } from 'luxon'

const MIN_PASSWORD_LEN = 6

function coerceDateOnly(value: unknown) {
  if (!value) return null
  if (DateTime.isDateTime(value)) return value
  if (value instanceof Date) return DateTime.fromJSDate(value)
  if (typeof value === 'string') {
    const dt = DateTime.fromISO(value)
    return dt.isValid ? dt : null
  }
  return null
}

function customerFullName(firstName: string, lastName: string) {
  return `${String(firstName).trim()} ${String(lastName).trim()}`.trim()
}

/** `null` absent/blank, `false` too short, otherwise valid password */
function parseCustomerPassword(input: unknown): string | null | false {
  if (input === undefined || input === null) return null
  const s = String(input).trim()
  if (!s.length) return null
  if (s.length < MIN_PASSWORD_LEN) return false
  return s
}

export default class CustomersController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const segment = String(ctx.request.input('segment') ?? '').trim()

    const query = Customer.query()
    if (segment) query.where('segment', segment)
    if (q)
      query
        .whereILike('email', `%${q}%`)
        .orWhereILike('firstName', `%${q}%`)
        .orWhereILike('lastName', `%${q}%`)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const customer = await Customer.find(params.id)
    if (!customer) return response.notFound({ code: 'NOT_FOUND', message: 'Customer not found' })
    return response.ok(customer)
  }

  async store({ request, response }: HttpContext) {
    const payload = request.only([
      'firstName',
      'lastName',
      'email',
      'phone',
      'dateOfBirth',
      'nationality',
      'passportNumber',
      'address',
      'segment',
      'preferences',
      'notes',
    ])

    if (!payload.firstName || !payload.lastName || !payload.email || !payload.phone) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'firstName, lastName, email, phone are required',
      })
    }

    const passwordParsed = parseCustomerPassword(request.input('password'))
    if (passwordParsed === null) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: `password is required (minimum ${MIN_PASSWORD_LEN} characters)`,
      })
    }
    if (passwordParsed === false) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: `password must be at least ${MIN_PASSWORD_LEN} characters`,
      })
    }

    const emailNorm = String(payload.email).trim().toLowerCase()
    const dupCustomer = await Customer.query().where('email', emailNorm).first()
    if (dupCustomer) {
      return response.conflict({ code: 'EMAIL_IN_USE', message: 'Customer email already in use' })
    }
    const dupUser = await User.query().where('email', emailNorm).first()
    if (dupUser) {
      return response.conflict({ code: 'EMAIL_IN_USE', message: 'Email already registered as a user' })
    }

    const clientRole = await Role.query().where('name', 'client').first()
    if (!clientRole) {
      return response.internalServerError({
        code: 'ROLE_MISSING',
        message: 'client role is not seeded',
      })
    }

    const customer = await db.transaction(async (trx) => {
      const user = await User.create(
        {
          email: emailNorm,
          name: customerFullName(String(payload.firstName), String(payload.lastName)),
          passwordHash: await hash.make(passwordParsed),
          passwordChangedAt: DateTime.now(),
          status: 'active',
          phone: String(payload.phone),
          department: null,
        },
        { client: trx }
      )

      await user.related('roles').sync([clientRole.id])

      return Customer.create(
        {
          ...payload,
          email: emailNorm,
          dateOfBirth: coerceDateOnly(payload.dateOfBirth),
          segment: payload.segment ?? 'new',
          preferences: payload.preferences ?? {},
          totalBookings: 0,
          totalSpent: 0,
          averageRating: 0,
          loyaltyPoints: 0,
          lastActivityAt: DateTime.now(),
          userId: user.id,
        },
        { client: trx }
      )
    })

    return response.created(customer)
  }

  async update({ params, request, response }: HttpContext) {
    const customer = await Customer.find(params.id)
    if (!customer) return response.notFound({ code: 'NOT_FOUND', message: 'Customer not found' })

    const payload = request.only([
      'firstName',
      'lastName',
      'email',
      'phone',
      'dateOfBirth',
      'nationality',
      'passportNumber',
      'address',
      'segment',
      'preferences',
      'notes',
    ])

    const passwordParsed = parseCustomerPassword(request.input('password'))
    if (passwordParsed === false) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: `password must be at least ${MIN_PASSWORD_LEN} characters`,
      })
    }

    const nextFirst =
      payload.firstName !== undefined ? String(payload.firstName).trim() : customer.firstName
    const nextLast =
      payload.lastName !== undefined ? String(payload.lastName).trim() : customer.lastName
    const nextEmail =
      payload.email !== undefined ? String(payload.email).trim().toLowerCase() : customer.email
    const nextPhone =
      payload.phone !== undefined ? String(payload.phone).trim() : customer.phone

    const dupCustomer = await Customer.query().where('email', nextEmail).whereNot('id', customer.id).first()
    if (dupCustomer) {
      return response.conflict({ code: 'EMAIL_IN_USE', message: 'Customer email already in use' })
    }

    if (customer.userId) {
      const dupUser = await User.query().where('email', nextEmail).whereNot('id', customer.userId).first()
      if (dupUser) {
        return response.conflict({ code: 'EMAIL_IN_USE', message: 'Email already registered as a user' })
      }
    } else if (passwordParsed !== null) {
      const dupUser = await User.query().where('email', nextEmail).first()
      if (dupUser) {
        return response.conflict({ code: 'EMAIL_IN_USE', message: 'Email already registered as a user' })
      }
    }

    const clientRole = await Role.query().where('name', 'client').first()
    if (!clientRole) {
      return response.internalServerError({
        code: 'ROLE_MISSING',
        message: 'client role is not seeded',
      })
    }

    await db.transaction(async (trx) => {
      if (!customer.userId && passwordParsed !== null) {
        const user = await User.create(
          {
            email: nextEmail,
            name: customerFullName(nextFirst, nextLast),
            passwordHash: await hash.make(passwordParsed),
            passwordChangedAt: DateTime.now(),
            status: 'active',
            phone: nextPhone,
            department: null,
          },
          { client: trx }
        )
        await user.related('roles').sync([clientRole.id])
        customer.useTransaction(trx)
        customer.userId = user.id
      } else if (customer.userId) {
        const user = await User.query({ client: trx }).where('id', customer.userId).firstOrFail()
        user.email = nextEmail
        user.name = customerFullName(nextFirst, nextLast)
        user.phone = nextPhone
        if (passwordParsed !== null) {
          user.passwordHash = await hash.make(passwordParsed)
          user.passwordChangedAt = DateTime.now()
        }
        user.useTransaction(trx)
        await user.save()
      }

      if (payload.firstName !== undefined) customer.firstName = nextFirst
      if (payload.lastName !== undefined) customer.lastName = nextLast
      if (payload.email !== undefined) customer.email = nextEmail
      if (payload.phone !== undefined) customer.phone = nextPhone
      if (payload.nationality !== undefined) customer.nationality = payload.nationality as string | null
      if (payload.passportNumber !== undefined)
        customer.passportNumber = payload.passportNumber as string | null
      if (payload.address !== undefined) customer.address = payload.address as Record<string, unknown> | null
      if (payload.segment !== undefined) customer.segment = String(payload.segment)
      if (payload.preferences !== undefined)
        customer.preferences = (payload.preferences ?? {}) as Record<string, unknown>
      if (payload.notes !== undefined) customer.notes = payload.notes as string | null
      if (payload.dateOfBirth !== undefined)
        customer.dateOfBirth = coerceDateOnly(payload.dateOfBirth)

      customer.lastActivityAt = DateTime.now()
      customer.useTransaction(trx)
      await customer.save()
    })

    await customer.refresh()
    return response.ok(customer)
  }

  async destroy({ params, response }: HttpContext) {
    const customer = await Customer.find(params.id)
    if (!customer) return response.notFound({ code: 'NOT_FOUND', message: 'Customer not found' })

    const uid = customer.userId
    await customer.delete()
    if (uid) {
      const user = await User.find(uid)
      if (user) await user.delete()
    }

    return response.noContent()
  }

  async interactions({ response }: HttpContext) {
    return response.ok([])
  }

  async feedback({ response }: HttpContext) {
    return response.ok([])
  }
}
