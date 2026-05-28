import type { HttpContext } from '@adonisjs/core/http'
import { getPagination } from '#controllers/_utils'

export default class FinancialController {
  async summary({ response }: HttpContext) {
    return response.ok({
      totalRevenue: 0,
      totalExpenses: 0,
      netProfit: 0,
      pendingInvoices: 0,
      overdueInvoices: 0,
      pendingCommissions: 0,
    })
  }

  async transactions(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    return ctx.response.ok({ data: [], meta: { page, perPage, total: 0 } })
  }

  async createTransaction({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Transaction creation not implemented yet',
    })
  }

  async invoices(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    return ctx.response.ok({ data: [], meta: { page, perPage, total: 0 } })
  }

  async createInvoice({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Invoice creation not implemented yet',
    })
  }

  async payInvoice({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Invoice pay not implemented yet',
    })
  }

  async commissions(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    return ctx.response.ok({ data: [], meta: { page, perPage, total: 0 } })
  }

  async createCommission({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Commission creation not implemented yet',
    })
  }

  async approveCommission({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Commission approval not implemented yet',
    })
  }

  async payCommission({ response }: HttpContext) {
    return response.notImplemented({
      code: 'NOT_IMPLEMENTED',
      message: 'Commission pay not implemented yet',
    })
  }
}
