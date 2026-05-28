import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class Customer extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare firstName: string

  @column()
  declare lastName: string

  @column()
  declare email: string

  @column()
  declare phone: string

  @column.date()
  declare dateOfBirth: DateTime | null

  @column()
  declare nationality: string | null

  @column()
  declare passportNumber: string | null

  @column()
  declare address: Record<string, unknown> | null

  @column()
  declare segment: string

  @column()
  declare preferences: Record<string, unknown>

  @column()
  declare totalBookings: number

  @column()
  declare totalSpent: number

  @column()
  declare averageRating: number

  @column()
  declare loyaltyPoints: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare lastActivityAt: DateTime

  @column()
  declare notes: string | null

  @column()
  declare userId: string | null

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}
