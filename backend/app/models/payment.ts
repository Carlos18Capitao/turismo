import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Booking from '#models/booking'

export default class Payment extends BaseModel {
  static table = 'payments'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare bookingId: string

  @column()
  declare method: string

  @column()
  declare amount: number

  @column()
  declare status: string

  @column()
  declare transactionId: string | null

  @column.dateTime()
  declare processedAt: DateTime | null

  @belongsTo(() => Booking, { foreignKey: 'bookingId' })
  declare booking: BelongsTo<typeof Booking>
}
