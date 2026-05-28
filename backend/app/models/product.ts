import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import ProductVariant from '#models/product_variant'
import SeasonalPrice from '#models/seasonal_price'
import PromotionalPrice from '#models/promotional_price'
import AvailabilityRule from '#models/availability_rule'

function jsonPrepare(value: unknown) {
  if (value === undefined) return null
  if (value === null) return null
  return JSON.stringify(value)
}

function jsonPrepareArray(value: unknown) {
  if (value === undefined || value === null) return JSON.stringify([])
  return JSON.stringify(value)
}

export default class Product extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare name: string

  @column()
  declare type: string

  @column()
  declare description: string

  @column()
  declare price: number

  @column()
  declare availability: number

  @column()
  declare status: string

  @column()
  declare supplier: string

  @column()
  declare coverImage: string | null

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare images: string[]

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare location: Record<string, unknown> | null

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare inclusions: string[]

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare exclusions: string[]

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare itinerary: unknown[]

  @column()
  declare groupMin: number | null

  @column()
  declare groupMax: number | null

  @column()
  declare adultPrice: number | null

  @column()
  declare childPrice: number | null

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare flightDetails: Record<string, unknown> | null

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare hotelDetails: Record<string, unknown> | null

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare activityDetails: Record<string, unknown> | null

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare carDetails: Record<string, unknown> | null

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare packageDetails: Record<string, unknown> | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => ProductVariant)
  declare variants: HasMany<typeof ProductVariant>

  @hasMany(() => SeasonalPrice)
  declare seasonalPrices: HasMany<typeof SeasonalPrice>

  @hasMany(() => PromotionalPrice)
  declare promotionalPrices: HasMany<typeof PromotionalPrice>

  @hasMany(() => AvailabilityRule)
  declare availabilityRules: HasMany<typeof AvailabilityRule>
}
