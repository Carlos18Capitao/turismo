import type { HttpContext } from '@adonisjs/core/http'
import Role from '#models/role'
import Permission from '#models/permission'
import { getPagination } from '#controllers/_utils'

export default class RolesController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()

    const query = Role.query()
    if (q) query.whereILike('name', `%${q}%`)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const role = await Role.find(params.id)
    if (!role) return response.notFound({ code: 'NOT_FOUND', message: 'Role not found' })
    await role.load('permissions')
    return response.ok(role)
  }

  async store({ request, response }: HttpContext) {
    const name = String(request.input('name') ?? '').trim()
    if (!name)
      return response.unprocessableEntity({ code: 'VALIDATION_ERROR', message: 'name is required' })

    const role = await Role.create({
      name,
      description: request.input('description') ?? null,
      color: request.input('color') ?? null,
      isSystem: Boolean(request.input('isSystem') ?? false),
    })
    return response.created(role)
  }

  async update({ params, request, response }: HttpContext) {
    const role = await Role.find(params.id)
    if (!role) return response.notFound({ code: 'NOT_FOUND', message: 'Role not found' })

    const name = request.input('name')
    const description = request.input('description')
    const color = request.input('color')
    const isSystem = request.input('isSystem')

    if (name !== undefined) role.name = String(name)
    if (description !== undefined)
      role.description = description === null ? null : String(description)
    if (color !== undefined) role.color = color === null ? null : String(color)
    if (isSystem !== undefined) role.isSystem = Boolean(isSystem)

    await role.save()
    return response.ok(role)
  }

  async destroy({ params, response }: HttpContext) {
    const role = await Role.find(params.id)
    if (!role) return response.notFound({ code: 'NOT_FOUND', message: 'Role not found' })
    await role.delete()
    return response.noContent()
  }

  async setPermissions({ params, request, response }: HttpContext) {
    const role = await Role.find(params.id)
    if (!role) return response.notFound({ code: 'NOT_FOUND', message: 'Role not found' })

    const codes = request.input('permissionCodes') ?? request.input('permissions')
    if (!Array.isArray(codes)) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'permissions must be an array of permission codes',
      })
    }

    const permissions = await Permission.query().whereIn('code', codes.map(String))
    await role.related('permissions').sync(permissions.map((p) => p.id))
    await role.load('permissions')
    return response.ok(role)
  }
}
