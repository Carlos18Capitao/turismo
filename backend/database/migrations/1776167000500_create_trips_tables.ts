import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'trips'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('name').notNullable()
      table.text('description').nullable()
      table.string('visibility').notNullable().defaultTo('private')
      table.string('status').notNullable().defaultTo('draft')

      table.uuid('created_by').notNullable().references('id').inTable('users').onDelete('RESTRICT')
      table.string('created_by_name').notNullable()

      table.jsonb('route').notNullable().defaultTo('{}')
      table.jsonb('itinerary').notNullable().defaultTo('[]')

      table.date('start_date').notNullable()
      table.date('end_date').notNullable()

      table.integer('total_budget').nullable()
      table.integer('estimated_cost').notNullable().defaultTo(0)
      table.string('currency').notNullable().defaultTo('EUR')
      table.integer('travelers').notNullable().defaultTo(1)

      table.jsonb('tags').notNullable().defaultTo('[]')
      table.string('cover_image').nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.index(['created_by'])
      table.index(['status'])
      table.index(['visibility'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
