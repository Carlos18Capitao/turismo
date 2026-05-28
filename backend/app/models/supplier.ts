import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

function jsonPrepare(value: unknown) {
  if (value === undefined) return null
  if (value === null) return null
  return JSON.stringify(value)
}

function jsonPrepareArray(value: unknown) {
  if (value === undefined || value === null) return JSON.stringify([])
  return JSON.stringify(value)
}

export default class Supplier extends BaseModel {
  @column({ isPrimary: true })
  declare id: string

  @column()
  declare name: string

  @column()
  declare type: string

  @column()
  declare taxId: string

  @column()
  declare email: string

  @column()
  declare phone: string

  @column()
  declare website: string | null

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare address: Record<string, unknown>

  @column({
    prepare: jsonPrepareArray,
    consume: (value) => value,
  })
  declare contacts: unknown[]

  @column({
    prepare: jsonPrepare,
    consume: (value) => value,
  })
  declare bankDetails: Record<string, unknown> | null

  @column()
  declare rating: number

  @column()
  declare isActive: boolean

  @column()
  declare notes: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
