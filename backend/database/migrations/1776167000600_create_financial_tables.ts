import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('transactions', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('type').notNullable()
      table.string('category').notNullable()
      table.text('description').notNullable()
      table.integer('amount').notNullable()
      table.date('date').notNullable()
      table.string('reference').nullable()
      table.uuid('booking_id').nullable()
      table.uuid('customer_id').nullable()
      table.text('notes').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['type'])
      table.index(['category'])
      table.index(['date'])
      table.index(['booking_id'])
      table.index(['customer_id'])
    })

    this.schema.createTable('invoices', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('number').notNullable().unique()
      table.uuid('customer_id').notNullable()
      table.string('customer_name').notNullable()
      table.uuid('booking_id').nullable()
      table.integer('subtotal').notNullable()
      table.integer('tax').notNullable().defaultTo(0)
      table.integer('total').notNullable()
      table.string('status').notNullable().defaultTo('draft')
      table.date('issue_date').notNullable()
      table.date('due_date').notNullable()
      table.date('paid_date').nullable()
      table.text('notes').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['customer_id'])
      table.index(['booking_id'])
      table.index(['status'])
    })

    this.schema.createTable('invoice_items', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('invoice_id')
        .notNullable()
        .references('id')
        .inTable('invoices')
        .onDelete('CASCADE')
      table.text('description').notNullable()
      table.integer('quantity').notNullable().defaultTo(1)
      table.integer('unit_price').notNullable()
      table.integer('total').notNullable()
      table.index(['invoice_id'])
    })

    this.schema.createTable('commissions', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.uuid('agent_id').notNullable()
      table.string('agent_name').notNullable()
      table.string('agent_type').notNullable()
      table.uuid('booking_id').notNullable()
      table.integer('booking_value').notNullable()
      table.decimal('commission_rate', 10, 4).notNullable()
      table.integer('commission_amount').notNullable()
      table.string('status').notNullable().defaultTo('pending')
      table.date('created_date').notNullable()
      table.date('paid_date').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['agent_id'])
      table.index(['booking_id'])
      table.index(['status'])
    })
  }

  async down() {
    this.schema.dropTable('commissions')
    this.schema.dropTable('invoice_items')
    this.schema.dropTable('invoices')
    this.schema.dropTable('transactions')
  }
}
