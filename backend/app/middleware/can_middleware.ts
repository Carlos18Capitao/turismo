import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import Permission from '#models/permission'

export default class CanMiddleware {
  async handle(ctx: HttpContext, next: NextFn, options: { permission?: string } = {}) {
    const permissionCode = options.permission
    if (!permissionCode) {
      return next()
    }

    const user = ctx.user
    if (!user) {
      return ctx.response.unauthorized({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
    }

    await user.load('roles', (rolesQuery) => {
      rolesQuery.preload('permissions', (permissionsQuery) => {
        permissionsQuery.where('code', permissionCode)
      })
    })

    const has = user.roles.some((role) =>
      role.permissions.some((p: Permission) => p.code === permissionCode)
    )
    if (!has) {
      return ctx.response.forbidden({
        code: 'FORBIDDEN',
        message: 'Missing permission',
        details: { permission: permissionCode },
      })
    }

    return next()
  }
}
