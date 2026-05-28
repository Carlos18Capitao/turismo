import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import { DateTime } from 'luxon'
import User from '#models/user'
import Role from '#models/role'
import { getPagination } from '#controllers/_utils'

function rolesContainClient(roles: Role[]) {
  return roles.some((r) => r.name === 'client')
}

export default class UsersController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()

    const query = User.query().preload('roles')
    if (q) {
      query.whereILike('email', `%${q}%`).orWhereILike('name', `%${q}%`)
    }

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const user = await User.find(params.id)
    if (!user) return response.notFound({ code: 'NOT_FOUND', message: 'User not found' })
    await user.load('roles')
    return response.ok(user)
  }

  async store({ request, response }: HttpContext) {
    const email = String(request.input('email') ?? '')
      .trim()
      .toLowerCase()
    const name = String(request.input('name') ?? '').trim()
    const phone = request.input('phone')
    const department = request.input('department')
    const status = request.input('status')
    const passwordInput = request.input('password')

    const roleId = request.input('roleId')
    const roleIds = request.input('roleIds')
    const roleNames = request.input('roles')

    if (!email || !name) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'email and name are required',
      })
    }

    const resolvedRoleIds: string[] = []
    if (typeof roleId === 'string' && roleId.trim()) resolvedRoleIds.push(roleId.trim())
    if (Array.isArray(roleIds)) resolvedRoleIds.push(...roleIds.map(String))

    let rolesToAssign: Role[] | null = null
    if (resolvedRoleIds.length) {
      rolesToAssign = await Role.query().whereIn('id', resolvedRoleIds)
    } else if (Array.isArray(roleNames) && roleNames.length) {
      rolesToAssign = await Role.query().whereIn('name', roleNames.map(String))
    }

    if (rolesToAssign && rolesContainClient(rolesToAssign)) {
      return response.unprocessableEntity({
        code: 'INVALID_ROLE',
        message:
          'Staff user management cannot assign the client role; use Customer Management instead.',
      })
    }

    const password =
      passwordInput !== undefined && passwordInput !== null && String(passwordInput).length
        ? String(passwordInput)
        : 'sistur123'

    const user = await User.create({
      email,
      name,
      passwordHash: await hash.make(password),
      status: status ? (String(status) as any) : 'active',
      phone: phone === undefined ? null : phone === null ? null : String(phone),
      department: department === undefined ? null : department === null ? null : String(department),
    })

    if (rolesToAssign?.length) {
      await user.related('roles').sync(rolesToAssign.map((r) => r.id))
    }

    await user.load('roles')
    return response.created(user)
  }

  async update({ params, request, response }: HttpContext) {
    const user = await User.find(params.id)
    if (!user) return response.notFound({ code: 'NOT_FOUND', message: 'User not found' })

    const name = request.input('name')
    const status = request.input('status')
    const phone = request.input('phone')
    const department = request.input('department')
    const password = request.input('password')
    const roleId = request.input('roleId')
    const roleIds = request.input('roleIds')
    const roleNames = request.input('roles')

    const resolvedRoleIds: string[] = []
    if (typeof roleId === 'string' && roleId.trim()) resolvedRoleIds.push(roleId.trim())
    if (Array.isArray(roleIds)) resolvedRoleIds.push(...roleIds.map(String))

    const wantsRoleSyncById = resolvedRoleIds.length > 0
    const wantsRoleSyncByName = Array.isArray(roleNames)

    if (wantsRoleSyncById) {
      const roles = await Role.query().whereIn('id', resolvedRoleIds)
      if (rolesContainClient(roles)) {
        return response.unprocessableEntity({
          code: 'INVALID_ROLE',
          message:
            'Staff user management cannot assign the client role; use Customer Management instead.',
        })
      }
    } else if (wantsRoleSyncByName) {
      const roles = await Role.query().whereIn('name', roleNames.map(String))
      if (rolesContainClient(roles)) {
        return response.unprocessableEntity({
          code: 'INVALID_ROLE',
          message:
            'Staff user management cannot assign the client role; use Customer Management instead.',
        })
      }
    }

    if (name !== undefined) user.name = String(name)
    if (status !== undefined) user.status = String(status) as any
    if (phone !== undefined) user.phone = phone === null ? null : String(phone)
    if (department !== undefined) user.department = department === null ? null : String(department)
    if (password !== undefined && password !== null && String(password).length) {
      user.passwordHash = await hash.make(String(password))
      user.passwordChangedAt = DateTime.now()
    }

    await user.save()

    if (wantsRoleSyncById) {
      const roles = await Role.query().whereIn('id', resolvedRoleIds)
      await user.related('roles').sync(roles.map((r) => r.id))
    } else if (wantsRoleSyncByName) {
      const roles = await Role.query().whereIn('name', roleNames.map(String))
      await user.related('roles').sync(roles.map((r) => r.id))
    }

    await user.load('roles')
    return response.ok(user)
  }

  async destroy({ params, response }: HttpContext) {
    const user = await User.find(params.id)
    if (!user) return response.notFound({ code: 'NOT_FOUND', message: 'User not found' })
    await user.delete()
    return response.noContent()
  }
}
