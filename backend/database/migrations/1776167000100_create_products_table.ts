import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'products'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)

      table.string('name').notNullable()
      table.string('type').notNullable()
      table.text('description').notNullable()

      table.integer('price').notNullable()
      table.integer('availability').notNullable().defaultTo(0)
      table.string('status').notNullable().defaultTo('draft')
      table.string('supplier').notNullable()

      table.string('cover_image').nullable()
      table.jsonb('images').notNullable().defaultTo('[]')
      table.jsonb('location').nullable()

      table.jsonb('inclusions').notNullable().defaultTo('[]')
      table.jsonb('exclusions').notNullable().defaultTo('[]')
      table.jsonb('itinerary').notNullable().defaultTo('[]')

      table.integer('group_min').nullable()
      table.integer('group_max').nullable()
      table.integer('adult_price').nullable()
      table.integer('child_price').nullable()

      table.jsonb('flight_details').nullable()
      table.jsonb('hotel_details').nullable()
      table.jsonb('activity_details').nullable()
      table.jsonb('car_details').nullable()
      table.jsonb('package_details').nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.index(['type'])
      table.index(['status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
