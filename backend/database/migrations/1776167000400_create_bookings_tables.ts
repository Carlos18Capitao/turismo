import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('bookings', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('booking_number').notNullable().unique()
      table.string('confirmation_code').notNullable()

      table.uuid('product_id').notNullable()
      table.string('product_name').notNullable()
      table.string('product_type').notNullable()
      table.uuid('variant_id').nullable()
      table.string('variant_name').nullable()

      table.date('check_in').notNullable()
      table.date('check_out').notNullable()
      table.integer('quantity').notNullable().defaultTo(1)

      table.integer('base_price').notNullable()
      table.integer('extras_total').notNullable().defaultTo(0)
      table.integer('total_price').notNullable()

      table.string('status').notNullable().defaultTo('pending')
      table.text('notes').nullable()

      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      table.index(['product_id'])
      table.index(['status'])
      table.index(['check_in', 'check_out'])
    })

    this.schema.createTable('booking_travelers', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('booking_id')
        .notNullable()
        .references('id')
        .inTable('bookings')
        .onDelete('CASCADE')
      table.string('first_name').notNullable()
      table.string('last_name').notNullable()
      table.string('email', 254).notNullable()
      table.string('phone').notNullable()
      table.date('date_of_birth').notNullable()
      table.string('document_type').notNullable()
      table.string('document_number').notNullable()
      table.string('nationality').notNullable()
      table.index(['booking_id'])
    })

    this.schema.createTable('booking_extras', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('booking_id')
        .notNullable()
        .references('id')
        .inTable('bookings')
        .onDelete('CASCADE')
      table.string('name').notNullable()
      table.text('description').notNullable()
      table.integer('price').notNullable()
      table.integer('quantity').notNullable().defaultTo(1)
      table.index(['booking_id'])
    })

    this.schema.createTable('payments', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('booking_id')
        .notNullable()
        .references('id')
        .inTable('bookings')
        .onDelete('CASCADE')
      table.string('method').notNullable()
      table.integer('amount').notNullable()
      table.string('status').notNullable().defaultTo('pending')
      table.string('transaction_id').nullable()
      table.timestamp('processed_at', { useTz: true }).nullable()
      table.index(['booking_id'])
      table.index(['status'])
    })
  }

  async down() {
    this.schema.dropTable('payments')
    this.schema.dropTable('booking_extras')
    this.schema.dropTable('booking_travelers')
    this.schema.dropTable('bookings')
  }
}
