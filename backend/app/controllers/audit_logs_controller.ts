import type { HttpContext } from '@adonisjs/core/http'
import AuditLog from '#models/audit_log'
import { getPagination } from '#controllers/_utils'

export default class AuditLogsController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const module = String(ctx.request.input('module') ?? '').trim()
    const action = String(ctx.request.input('action') ?? '').trim()

    const query = AuditLog.query().orderBy('createdAt', 'desc')
    if (module) query.where('module', module)
    if (action) query.where('action', action)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }
}
