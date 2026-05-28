import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import app from '@adonisjs/core/services/app'
import jwt from 'jsonwebtoken'
import { createId } from '@paralleldrive/cuid2'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import Role from '#models/role'
import Customer from '#models/customer'
import { splitDisplayName } from '#utils/split_display_name'

export default class AuthController {
  private buildTokenResponse(user: User) {
    const secret = process.env.APP_KEY
    if (!secret) {
      return {
        ok: false as const,
        error: {
          status: 500,
          body: { code: 'SERVER_MISCONFIG', message: 'APP_KEY not configured' },
        },
      }
    }

    const accessToken = jwt.sign({ email: user.email, name: user.name }, secret, {
      subject: user.id,
      expiresIn: '7d',
    })

    return {
      ok: true as const,
      data: {
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: 60 * 60 * 24 * 7,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
    }
  }

  async login({ request, response }: HttpContext) {
    const email = String(request.input('email') ?? '')
      .trim()
      .toLowerCase()
    const password = String(request.input('password') ?? '').trim()

    if (!email || !password) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'Email and password are required',
      })
    }

    const user = await User.query().where('email', email).first()
    if (!user) {
      return response.unauthorized({ code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' })
    }

    const ok = await hash.verify(user.passwordHash, password)
    if (!ok) {
      return response.unauthorized({ code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' })
    }

    const tokenRes = this.buildTokenResponse(user)
    if (!tokenRes.ok) return response.status(tokenRes.error.status).send(tokenRes.error.body)
    return response.ok(tokenRes.data)
  }

  async register({ request, response }: HttpContext) {
    const name = String(request.input('name') ?? '').trim()
    const email = String(request.input('email') ?? '')
      .trim()
      .toLowerCase()
    const password = String(request.input('password') ?? '')

    if (!name || !email || !password) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'Name, email and password are required',
      })
    }

    if (password.length < 6) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'Password must be at least 6 characters',
      })
    }

    const exists = await User.query().where('email', email).first()
    if (exists) {
      return response.conflict({ code: 'EMAIL_IN_USE', message: 'Email already in use' })
    }

    const customerEmailTaken = await Customer.query().where('email', email).first()
    if (customerEmailTaken) {
      return response.conflict({
        code: 'EMAIL_IN_USE',
        message: 'Email already registered as a customer record',
      })
    }

    const clientRole = await Role.firstOrCreate(
      { name: 'client' },
      { name: 'client', description: 'Cliente', color: '#22c55e', isSystem: true }
    )

    const { firstName, lastName } = splitDisplayName(name)

    const user = await db.transaction(async (trx) => {
      const created = await User.create(
        {
          name,
          email,
          passwordHash: await hash.make(password),
          passwordChangedAt: DateTime.now(),
          status: 'active',
        },
        { client: trx }
      )

      await created.related('roles').sync([clientRole.id])

      await Customer.create(
        {
          firstName,
          lastName,
          email,
          phone: '-',
          segment: 'new',
          preferences: {},
          totalBookings: 0,
          totalSpent: 0,
          averageRating: 0,
          loyaltyPoints: 0,
          lastActivityAt: DateTime.now(),
          notes: 'Conta criada pelo portal',
          userId: created.id,
        },
        { client: trx }
      )

      return created
    })

    const tokenRes = this.buildTokenResponse(user)
    if (!tokenRes.ok) return response.status(tokenRes.error.status).send(tokenRes.error.body)
    return response.created(tokenRes.data)
  }

  async forgotPassword({ request, response }: HttpContext) {
    const email = String(request.input('email') ?? '')
      .trim()
      .toLowerCase()
    if (!email) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'Email is required',
      })
    }

    // Dev-safe placeholder: do not reveal whether the email exists.
    // Implement real email + reset-token flow later.
    return response.ok({
      code: 'OK',
      message: 'Se o email existir, irá receber instruções para recuperar a palavra‑passe.',
    })
  }

  async refresh({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Refresh token flow not implemented',
    })
  }

  async me({ response, user }: HttpContext) {
    if (!user) {
      return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    await user.load('roles', (q) => q.preload('permissions'))

    return response.ok({
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      department: user.department,
      profile: user.profile ?? null,
      preferences: user.preferences ?? {},
      passwordChangedAt: user.passwordChangedAt,
      roles: user.roles.map((r) => ({ id: r.id, name: r.name })),
      permissions: Array.from(new Set(user.roles.flatMap((r) => r.permissions.map((p) => p.code)))),
    })
  }

  async updateMe({ request, response, user }: HttpContext) {
    if (!user) {
      return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    const payload = request.only(['name', 'email', 'phone', 'department', 'profile', 'preferences'])

    if (payload.name !== undefined) user.name = String(payload.name).trim()

    if (payload.email !== undefined) {
      const email = String(payload.email).trim().toLowerCase()
      if (!email) {
        return response.unprocessableEntity({
          code: 'VALIDATION_ERROR',
          message: 'email cannot be empty',
        })
      }

      const exists = await User.query().where('email', email).whereNot('id', user.id).first()
      if (exists) {
        return response.conflict({ code: 'EMAIL_IN_USE', message: 'Email already in use' })
      }
      user.email = email
    }

    if (payload.phone !== undefined)
      user.phone = payload.phone === null ? null : String(payload.phone)
    if (payload.department !== undefined)
      user.department = payload.department === null ? null : String(payload.department)

    if (payload.profile !== undefined) {
      user.profile = payload.profile === null ? null : (payload.profile as Record<string, unknown>)
    }

    if (payload.preferences !== undefined) {
      user.preferences = (payload.preferences ?? {}) as Record<string, unknown>
    }

    await user.save()

    await user.load('roles', (q) => q.preload('permissions'))

    return response.ok({
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      department: user.department,
      profile: user.profile ?? null,
      preferences: user.preferences ?? {},
      passwordChangedAt: user.passwordChangedAt,
      roles: user.roles.map((r) => ({ id: r.id, name: r.name })),
      permissions: Array.from(new Set(user.roles.flatMap((r) => r.permissions.map((p) => p.code)))),
    })
  }

  async changePassword({ request, response, user }: HttpContext) {
    if (!user) {
      return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    const currentPassword = String(request.input('currentPassword') ?? '')
    const newPassword = String(request.input('newPassword') ?? '')

    if (!currentPassword || !newPassword) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'currentPassword and newPassword are required',
      })
    }

    if (newPassword.length < 6) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'Password must be at least 6 characters',
      })
    }

    const ok = await hash.verify(user.passwordHash, currentPassword)
    if (!ok) {
      return response.unauthorized({
        code: 'INVALID_CREDENTIALS',
        message: 'Current password is incorrect',
      })
    }

    user.passwordHash = await hash.make(newPassword)
    user.passwordChangedAt = DateTime.now()
    await user.save()

    return response.ok({ code: 'OK', message: 'Password updated' })
  }

  async updateAvatar({ request, response, user }: HttpContext) {
    if (!user) {
      return response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    const avatar = request.file('avatar', {
      size: '5mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    })

    if (!avatar) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'avatar file is required',
      })
    }

    const fileName = `${createId()}.${avatar.extname || 'png'}`
    await avatar.move(app.makePath('tmp/uploads/avatars'), { name: fileName, overwrite: true })

    if (avatar.hasErrors) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'Invalid avatar file',
        details: avatar.errors,
      })
    }

    const existing = (user.profile ?? {}) as Record<string, unknown>
    user.profile = { ...existing, avatarUrl: `/api/v1/files/avatars/${fileName}` }
    await user.save()

    return response.ok({
      code: 'OK',
      avatarUrl: (user.profile as Record<string, unknown>)?.avatarUrl ?? null,
      profile: user.profile ?? null,
    })
  }
}
