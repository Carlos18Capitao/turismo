import type { HttpContext } from '@adonisjs/core/http'
import Product from '#models/product'
import ProductVariant from '#models/product_variant'
import SeasonalPrice from '#models/seasonal_price'
import PromotionalPrice from '#models/promotional_price'
import AvailabilityRule from '#models/availability_rule'
import { getPagination } from '#controllers/_utils'

type VariantPayload = {
  id?: string
  name: string
  description?: string
  priceModifier: number
  availability: number
  adultPrice?: number
  childPrice?: number
}
type SeasonalPricePayload = {
  id?: string
  name: string
  startDate: string
  endDate: string
  priceModifier: number
  isActive: boolean
}
type PromotionalPricePayload = {
  id?: string
  name: string
  code?: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  startDate: string
  endDate: string
  minQuantity?: number
  maxUses?: number
  currentUses?: number
  isActive: boolean
}
type AvailabilityRulePayload = {
  id?: string
  name: string
  type: string
  startDate?: string
  endDate?: string
  value?: number
  isActive: boolean
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}

export default class ProductsController {
  async index(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const type = String(ctx.request.input('type') ?? '').trim()
    const status = String(ctx.request.input('status') ?? '').trim()

    const query = Product.query().preload('variants')
    if (type) query.where('type', type)
    if (status) query.where('status', status)
    if (q) query.whereILike('name', `%${q}%`).orWhereILike('description', `%${q}%`)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async publicIndex(ctx: HttpContext) {
    const { page, perPage } = getPagination(ctx)
    const q = String(ctx.request.input('q') ?? '').trim()
    const type = String(ctx.request.input('type') ?? '').trim()

    const query = Product.query()
      .where('status', 'active')
      .preload('variants')
      .preload('seasonalPrices')
      .preload('promotionalPrices')
      .preload('availabilityRules')
    if (type) query.where('type', type)
    if (q) query.whereILike('name', `%${q}%`).orWhereILike('description', `%${q}%`)

    const result = await query.paginate(page, perPage)
    return ctx.response.ok(result)
  }

  async show({ params, response }: HttpContext) {
    const product = await Product.find(params.id)
    if (!product) return response.notFound({ code: 'NOT_FOUND', message: 'Product not found' })
    await product.load('variants')
    await product.load('seasonalPrices')
    await product.load('promotionalPrices')
    await product.load('availabilityRules')
    return response.ok(product)
  }

  async store({ request, response }: HttpContext) {
    const payload = request.only([
      'name',
      'type',
      'description',
      'price',
      'availability',
      'status',
      'supplier',
      'coverImage',
      'images',
      'location',
      'inclusions',
      'exclusions',
      'itinerary',
      'variants',
      'seasonalPrices',
      'promotionalPrices',
      'availabilityRules',
      'groupMin',
      'groupMax',
      'adultPrice',
      'childPrice',
      'flightDetails',
      'hotelDetails',
      'activityDetails',
      'carDetails',
      'packageDetails',
    ])

    if (!payload.name || !payload.type || !payload.description) {
      return response.unprocessableEntity({
        code: 'VALIDATION_ERROR',
        message: 'name, type, description are required',
      })
    }

    const product = await Product.create({
      ...payload,
      price: Number(payload.price ?? 0),
      availability: Number(payload.availability ?? 0),
      images: payload.images ?? [],
      inclusions: payload.inclusions ?? [],
      exclusions: payload.exclusions ?? [],
      itinerary: payload.itinerary ?? [],
    })

    const variants = asArray<VariantPayload>(payload.variants).map((v) => ({
      id: v.id,
      productId: product.id,
      name: v.name,
      description: v.description ?? null,
      priceModifier: Number(v.priceModifier ?? 0),
      availability: Number(v.availability ?? 0),
      adultPrice: v.adultPrice === undefined ? null : Number(v.adultPrice),
      childPrice: v.childPrice === undefined ? null : Number(v.childPrice),
    }))
    if (variants.length) await ProductVariant.createMany(variants as any)

    const seasonal = asArray<SeasonalPricePayload>(payload.seasonalPrices).map((s) => ({
      id: s.id,
      productId: product.id,
      name: s.name,
      startDate: s.startDate,
      endDate: s.endDate,
      priceModifier: Number(s.priceModifier ?? 0),
      isActive: Boolean(s.isActive),
    }))
    if (seasonal.length) await SeasonalPrice.createMany(seasonal as any)

    const promos = asArray<PromotionalPricePayload>(payload.promotionalPrices).map((p) => ({
      id: p.id,
      productId: product.id,
      name: p.name,
      code: p.code ? String(p.code) : null,
      discountType: p.discountType,
      discountValue: Number(p.discountValue ?? 0),
      startDate: p.startDate,
      endDate: p.endDate,
      minQuantity: p.minQuantity === undefined ? null : Number(p.minQuantity),
      maxUses: p.maxUses === undefined ? null : Number(p.maxUses),
      currentUses: Number(p.currentUses ?? 0),
      isActive: Boolean(p.isActive),
    }))
    if (promos.length) await PromotionalPrice.createMany(promos as any)

    const rules = asArray<AvailabilityRulePayload>(payload.availabilityRules).map((r) => ({
      id: r.id,
      productId: product.id,
      name: r.name,
      type: r.type,
      startDate: r.startDate ?? null,
      endDate: r.endDate ?? null,
      value: r.value === undefined ? null : Number(r.value),
      isActive: Boolean(r.isActive),
    }))
    if (rules.length) await AvailabilityRule.createMany(rules as any)

    await product.load('variants')
    await product.load('seasonalPrices')
    await product.load('promotionalPrices')
    await product.load('availabilityRules')
    return response.created(product)
  }

  async update({ params, request, response }: HttpContext) {
    const product = await Product.find(params.id)
    if (!product) return response.notFound({ code: 'NOT_FOUND', message: 'Product not found' })

    const payload = request.only([
      'name',
      'type',
      'description',
      'price',
      'availability',
      'status',
      'supplier',
      'coverImage',
      'images',
      'location',
      'inclusions',
      'exclusions',
      'itinerary',
      'variants',
      'seasonalPrices',
      'promotionalPrices',
      'availabilityRules',
      'groupMin',
      'groupMax',
      'adultPrice',
      'childPrice',
      'flightDetails',
      'hotelDetails',
      'activityDetails',
      'carDetails',
      'packageDetails',
    ])

    Object.assign(product, payload)
    if (payload.price !== undefined) product.price = Number(payload.price)
    if (payload.availability !== undefined) product.availability = Number(payload.availability)
    await product.save()

    if (payload.variants !== undefined) {
      const incoming = asArray<VariantPayload>(payload.variants)
      const keepIds = incoming.map((v) => v.id).filter(Boolean) as string[]

      await ProductVariant.query().where('productId', product.id).whereNotIn('id', keepIds).delete()

      for (const v of incoming) {
        if (v.id) {
          await ProductVariant.query()
            .where('id', v.id)
            .andWhere('productId', product.id)
            .update({
              name: v.name,
              description: v.description ?? null,
              priceModifier: Number(v.priceModifier ?? 0),
              availability: Number(v.availability ?? 0),
              adultPrice: v.adultPrice === undefined ? null : Number(v.adultPrice),
              childPrice: v.childPrice === undefined ? null : Number(v.childPrice),
            })
        } else {
          await ProductVariant.create({
            productId: product.id,
            name: v.name,
            description: v.description ?? null,
            priceModifier: Number(v.priceModifier ?? 0),
            availability: Number(v.availability ?? 0),
            adultPrice: v.adultPrice === undefined ? null : Number(v.adultPrice),
            childPrice: v.childPrice === undefined ? null : Number(v.childPrice),
          })
        }
      }
    }

    if (payload.seasonalPrices !== undefined) {
      const incoming = asArray<SeasonalPricePayload>(payload.seasonalPrices)
      const keepIds = incoming.map((s) => s.id).filter(Boolean) as string[]
      await SeasonalPrice.query().where('productId', product.id).whereNotIn('id', keepIds).delete()
      for (const s of incoming) {
        if (s.id) {
          await SeasonalPrice.query()
            .where('id', s.id)
            .andWhere('productId', product.id)
            .update({
              name: s.name,
              startDate: s.startDate,
              endDate: s.endDate,
              priceModifier: Number(s.priceModifier ?? 0),
              isActive: Boolean(s.isActive),
            })
        } else {
          await SeasonalPrice.create({
            productId: product.id,
            name: s.name,
            startDate: s.startDate as any,
            endDate: s.endDate as any,
            priceModifier: Number(s.priceModifier ?? 0),
            isActive: Boolean(s.isActive),
          })
        }
      }
    }

    if (payload.promotionalPrices !== undefined) {
      const incoming = asArray<PromotionalPricePayload>(payload.promotionalPrices)
      const keepIds = incoming.map((p) => p.id).filter(Boolean) as string[]
      await PromotionalPrice.query()
        .where('productId', product.id)
        .whereNotIn('id', keepIds)
        .delete()
      for (const p of incoming) {
        const row = {
          name: p.name,
          code: p.code ? String(p.code) : null,
          discountType: p.discountType,
          discountValue: Number(p.discountValue ?? 0),
          startDate: p.startDate,
          endDate: p.endDate,
          minQuantity: p.minQuantity === undefined ? null : Number(p.minQuantity),
          maxUses: p.maxUses === undefined ? null : Number(p.maxUses),
          currentUses: Number(p.currentUses ?? 0),
          isActive: Boolean(p.isActive),
        }
        if (p.id) {
          await PromotionalPrice.query()
            .where('id', p.id)
            .andWhere('productId', product.id)
            .update(row)
        } else {
          await PromotionalPrice.create({ productId: product.id, ...row } as any)
        }
      }
    }

    if (payload.availabilityRules !== undefined) {
      const incoming = asArray<AvailabilityRulePayload>(payload.availabilityRules)
      const keepIds = incoming.map((r) => r.id).filter(Boolean) as string[]
      await AvailabilityRule.query()
        .where('productId', product.id)
        .whereNotIn('id', keepIds)
        .delete()
      for (const r of incoming) {
        const row = {
          name: r.name,
          type: r.type,
          startDate: r.startDate ?? null,
          endDate: r.endDate ?? null,
          value: r.value === undefined ? null : Number(r.value),
          isActive: Boolean(r.isActive),
        }
        if (r.id) {
          await AvailabilityRule.query()
            .where('id', r.id)
            .andWhere('productId', product.id)
            .update(row)
        } else {
          await AvailabilityRule.create({ productId: product.id, ...row } as any)
        }
      }
    }

    await product.load('variants')
    await product.load('seasonalPrices')
    await product.load('promotionalPrices')
    await product.load('availabilityRules')
    return response.ok(product)
  }

  async destroy({ params, response }: HttpContext) {
    const product = await Product.find(params.id)
    if (!product) return response.notFound({ code: 'NOT_FOUND', message: 'Product not found' })
    await product.delete()
    return response.noContent()
  }

  async variants({ params, response }: HttpContext) {
    const variants = await ProductVariant.query().where('productId', params.id)
    return response.ok(variants)
  }

  async seasonalPrices({ params, response }: HttpContext) {
    const rows = await SeasonalPrice.query().where('productId', params.id)
    return response.ok(rows)
  }

  async promotionalPrices({ params, response }: HttpContext) {
    const rows = await PromotionalPrice.query().where('productId', params.id)
    return response.ok(rows)
  }

  async availabilityRules({ params, response }: HttpContext) {
    const rows = await AvailabilityRule.query().where('productId', params.id)
    return response.ok(rows)
  }
}
