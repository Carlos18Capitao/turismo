import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import jwt from 'jsonwebtoken'
import User from '#models/user'

type JwtPayload = {
  sub: string
  email: string
  name: string
}

declare module '@adonisjs/core/http' {
  export interface HttpContext {
    user?: User
  }
}

export default class JwtAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const header = ctx.request.header('authorization')
    if (!header || !header.toLowerCase().startsWith('bearer ')) {
      return ctx.response.unauthorized({ code: 'UNAUTHORIZED', message: 'Missing bearer token' })
    }

    const token = header.slice('bearer '.length).trim()
    const secret = process.env.APP_KEY
    if (!secret) {
      return ctx.response.internalServerError({
        code: 'SERVER_MISCONFIG',
        message: 'APP_KEY not configured',
      })
    }

    try {
      const decoded = jwt.verify(token, secret) as jwt.JwtPayload & JwtPayload
      const userId = decoded.sub
      const user = await User.find(userId)
      if (!user) {
        return ctx.response.unauthorized({ code: 'UNAUTHORIZED', message: 'Invalid token' })
      }

      ctx.user = user
      return next()
    } catch {
      return ctx.response.unauthorized({ code: 'UNAUTHORIZED', message: 'Invalid token' })
    }
  }
}
