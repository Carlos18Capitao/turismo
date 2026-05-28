import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import BookingTraveler from '#models/booking_traveler'
import BookingExtra from '#models/booking_extra'
import Payment from '#models/payment'
import Product from '#models/product'
import User from '#models/user'

export default class Booking extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare bookingNumber: string

  @column()
  declare confirmationCode: string

  @column()
  declare productId: string

  @column()
  declare productName: string

  @column()
  declare productType: string

  @column()
  declare variantId: string | null

  @column()
  declare variantName: string | null

  @column.date()
  declare checkIn: DateTime

  @column.date()
  declare checkOut: DateTime

  @column()
  declare quantity: number

  @column()
  declare basePrice: number

  @column()
  declare extrasTotal: number

  @column()
  declare totalPrice: number

  @column()
  declare status: string

  @column()
  declare notes: string | null

  @column()
  declare userId: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => BookingTraveler, {
    foreignKey: 'bookingId',
  })
  declare travelers: HasMany<typeof BookingTraveler>

  @hasMany(() => BookingExtra, {
    foreignKey: 'bookingId',
  })
  declare extras: HasMany<typeof BookingExtra>

  @hasOne(() => Payment, {
    foreignKey: 'bookingId',
  })
  declare payment: HasOne<typeof Payment>

  @belongsTo(() => User, {
    foreignKey: 'userId',
  })
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Product, {
    foreignKey: 'productId',
  })
  declare product: BelongsTo<typeof Product>
}
