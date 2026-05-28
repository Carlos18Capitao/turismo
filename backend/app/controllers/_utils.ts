import type { HttpContext } from '@adonisjs/core/http'

export function getPagination(ctx: HttpContext) {
  const page = Math.max(1, Number(ctx.request.input('page') ?? 1) || 1)
  const perPageRaw = Number(ctx.request.input('perPage') ?? 20) || 20
  const perPage = Math.min(100, Math.max(1, perPageRaw))
  return { page, perPage }
}
