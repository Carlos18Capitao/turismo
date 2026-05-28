import type { HttpContext } from '@adonisjs/core/http'
import Permission from '#models/permission'
import { getPagination } from '#controllers/_utils'

export default class PermissionsController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const category = String(ctx.request.input('category') ?? '').trim()

    const query = Permission.query()
    if (category) query.where('category', category)
    if (q) query.whereILike('name', `%${q}%`).orWhereILike('code', `%${q}%`)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }
}
