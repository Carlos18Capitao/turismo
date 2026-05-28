import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

function jsonPrepare(value: unknown) {
  if (value === undefined) return null
  if (value === null) return null
  return JSON.stringify(value)
}

function jsonPrepareArray(value: unknown) {
  if (value === undefined || value === null) return JSON.stringify([])
  return JSON.stringify(value)
}

export default class Trip extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare name: string

  @column()
  declare description: string | null

  @column()
  declare visibility: string

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare sharedWithUserIds: string[]

  @column()
  declare sharedWithSummary: string | null

  @column()
  declare status: string

  @column()
  declare createdBy: string

  @column()
  declare createdByName: string

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare route: Record<string, unknown>

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare itinerary: unknown[]

  @column.date()
  declare startDate: DateTime

  @column.date()
  declare endDate: DateTime

  @column()
  declare totalBudget: number | null

  @column()
  declare estimatedCost: number

  @column()
  declare currency: string

  @column()
  declare travelers: number

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare tags: string[]

  @column()
  declare coverImage: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User, {
    foreignKey: 'createdBy',
  })
  declare creator: BelongsTo<typeof User>
}
