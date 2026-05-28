import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('campaigns', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('name').notNullable()
      table.string('channel').notNullable()

      table.integer('reach').notNullable().defaultTo(0)
      table.integer('conversions').notNullable().defaultTo(0)
      table.integer('cost').notNullable().defaultTo(0)
      table.integer('revenue').notNullable().defaultTo(0)

      table.string('status').notNullable().defaultTo('draft') // draft|active|paused|ended
      table.date('start_date').notNullable()
      table.date('end_date').nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.index(['status'])
      table.index(['channel'])
      table.index(['start_date'])
    })
  }

  async down() {
    this.schema.dropTable('campaigns')
  }
}
