import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Customer from '#models/customer'

export default class CustomerFeedback extends BaseModel {
  static table = 'customer_feedback'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare customerId: string

  @column()
  declare bookingId: string | null

  @column()
  declare rating: number

  @column()
  declare title: string

  @column()
  declare comment: string

  @column.dateTime()
  declare date: DateTime

  @column()
  declare productName: string | null

  @column()
  declare response: string | null

  @column.dateTime()
  declare responseDate: DateTime | null

  @belongsTo(() => Customer, { foreignKey: 'customerId' })
  declare customer: BelongsTo<typeof Customer>
}
