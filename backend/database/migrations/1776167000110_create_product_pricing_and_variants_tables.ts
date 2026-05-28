import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('product_variants', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('product_id')
        .notNullable()
        .references('id')
        .inTable('products')
        .onDelete('CASCADE')
      table.string('name').notNullable()
      table.text('description').nullable()
      table.integer('price_modifier').notNullable().defaultTo(0)
      table.integer('availability').notNullable().defaultTo(0)
      table.integer('adult_price').nullable()
      table.integer('child_price').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['product_id'])
    })

    this.schema.createTable('seasonal_prices', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('product_id')
        .notNullable()
        .references('id')
        .inTable('products')
        .onDelete('CASCADE')
      table.string('name').notNullable()
      table.date('start_date').notNullable()
      table.date('end_date').notNullable()
      table.integer('price_modifier').notNullable().defaultTo(0)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['product_id'])
      table.index(['is_active'])
    })

    this.schema.createTable('promotional_prices', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('product_id')
        .notNullable()
        .references('id')
        .inTable('products')
        .onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('code').nullable()
      table.string('discount_type').notNullable()
      table.integer('discount_value').notNullable()
      table.date('start_date').notNullable()
      table.date('end_date').notNullable()
      table.integer('min_quantity').nullable()
      table.integer('max_uses').nullable()
      table.integer('current_uses').notNullable().defaultTo(0)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['product_id'])
      table.index(['code'])
      table.index(['is_active'])
    })

    this.schema.createTable('availability_rules', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('product_id')
        .notNullable()
        .references('id')
        .inTable('products')
        .onDelete('CASCADE')
      table.string('name').notNullable()
      table.string('type').notNullable()
      table.date('start_date').nullable()
      table.date('end_date').nullable()
      table.integer('value').nullable()
      table.boolean('is_active').notNullable().defaultTo(true)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['product_id'])
      table.index(['type'])
      table.index(['is_active'])
    })
  }

  async down() {
    this.schema.dropTable('availability_rules')
    this.schema.dropTable('promotional_prices')
    this.schema.dropTable('seasonal_prices')
    this.schema.dropTable('product_variants')
  }
}
