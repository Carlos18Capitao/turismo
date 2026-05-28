import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('customers', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('first_name').notNullable()
      table.string('last_name').notNullable()
      table.string('email', 254).notNullable().unique()
      table.string('phone').notNullable()
      table.date('date_of_birth').nullable()
      table.string('nationality').nullable()
      table.string('passport_number').nullable()
      table.jsonb('address').nullable()
      table.string('segment').notNullable().defaultTo('new')
      table.jsonb('preferences').notNullable().defaultTo('{}')
      table.integer('total_bookings').notNullable().defaultTo(0)
      table.integer('total_spent').notNullable().defaultTo(0)
      table.decimal('average_rating', 5, 2).notNullable().defaultTo(0)
      table.integer('loyalty_points').notNullable().defaultTo(0)
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('last_activity_at', { useTz: true }).notNullable()
      table.text('notes').nullable()
      table.index(['segment'])
    })

    this.schema.createTable('customer_interactions', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('customer_id')
        .notNullable()
        .references('id')
        .inTable('customers')
        .onDelete('CASCADE')
      table.string('type').notNullable()
      table.string('subject').notNullable()
      table.text('description').notNullable()
      table.timestamp('date', { useTz: true }).notNullable()
      table.string('handled_by').notNullable()
      table.boolean('resolved').notNullable().defaultTo(false)
      table.index(['customer_id'])
      table.index(['type'])
    })

    this.schema.createTable('customer_feedback', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('customer_id')
        .notNullable()
        .references('id')
        .inTable('customers')
        .onDelete('CASCADE')
      table.uuid('booking_id').nullable()
      table.integer('rating').notNullable()
      table.string('title').notNullable()
      table.text('comment').notNullable()
      table.timestamp('date', { useTz: true }).notNullable()
      table.string('product_name').nullable()
      table.text('response').nullable()
      table.timestamp('response_date', { useTz: true }).nullable()
      table.index(['customer_id'])
      table.index(['booking_id'])
    })
  }

  async down() {
    this.schema.dropTable('customer_feedback')
    this.schema.dropTable('customer_interactions')
    this.schema.dropTable('customers')
  }
}
