import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Booking from '#models/booking'

export default class BookingExtra extends BaseModel {
  static table = 'booking_extras'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare bookingId: string

  @column()
  declare name: string

  @column()
  declare description: string

  @column()
  declare price: number

  @column()
  declare quantity: number

  @belongsTo(() => Booking, { foreignKey: 'bookingId' })
  declare booking: BelongsTo<typeof Booking>
}
