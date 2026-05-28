import type { HttpContext } from '@adonisjs/core/http'
import Supplier from '#models/supplier'
import { getPagination } from '#controllers/_utils'

export default class SuppliersController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const type = String(ctx.request.input('type') ?? '').trim()
    const isActive = ctx.request.input('isActive')

    const query = Supplier.query()
    if (type) query.where('type', type)
    if (isActive !== undefined) query.where('isActive', Boolean(isActive))
    if (q) query.whereILike('name', `%${q}%`).orWhereILike('email', `%${q}%`)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const supplier = await Supplier.find(params.id)
    if (!supplier) return response.notFound({ code: 'NOT_FOUND', message: 'Supplier not found' })
    return response.ok(supplier)
  }

  async store({ request, response }: HttpContext) {
    const payload = request.only([
      'name',
      'type',
      'taxId',
      'email',
      'phone',
      'website',
      'address',
      'contacts',
      'bankDetails',
      'rating',
      'isActive',
      'notes',
    ])

    if (
      !payload.name ||
      !payload.type ||
      !payload.taxId ||
      !payload.email ||
      !payload.phone ||
      !payload.address
    ) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'name, type, taxId, email, phone, address are required',
      })
    }

    const supplier = await Supplier.create({
      ...payload,
      email: String(payload.email).trim().toLowerCase(),
      contacts: payload.contacts ?? [],
      rating: Number(payload.rating ?? 0),
      isActive: payload.isActive ?? true,
    })
    return response.created(supplier)
  }

  async update({ params, request, response }: HttpContext) {
    const supplier = await Supplier.find(params.id)
    if (!supplier) return response.notFound({ code: 'NOT_FOUND', message: 'Supplier not found' })

    const payload = request.only([
      'name',
      'type',
      'taxId',
      'email',
      'phone',
      'website',
      'address',
      'contacts',
      'bankDetails',
      'rating',
      'isActive',
      'notes',
    ])

    Object.assign(supplier, payload)
    if (payload.email !== undefined) supplier.email = String(payload.email).trim().toLowerCase()
    if (payload.rating !== undefined) supplier.rating = Number(payload.rating)
    await supplier.save()
    return response.ok(supplier)
  }

  async destroy({ params, response }: HttpContext) {
    const supplier = await Supplier.find(params.id)
    if (!supplier) return response.notFound({ code: 'NOT_FOUND', message: 'Supplier not found' })
    await supplier.delete()
    return response.noContent()
  }

  async contracts({ response }: HttpContext) {
    return response.ok([])
  }

  async payments({ response }: HttpContext) {
    return response.ok([])
  }
}
