import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('suppliers', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table.string('name').notNullable()
      table.string('type').notNullable()
      table.string('tax_id').notNullable()
      table.string('email', 254).notNullable()
      table.string('phone').notNullable()
      table.string('website').nullable()
      table.jsonb('address').notNullable().defaultTo('{}')
      table.jsonb('contacts').notNullable().defaultTo('[]')
      table.jsonb('bank_details').nullable()
      table.decimal('rating', 5, 2).notNullable().defaultTo(0)
      table.boolean('is_active').notNullable().defaultTo(true)
      table.text('notes').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['type'])
      table.index(['is_active'])
    })

    this.schema.createTable('supplier_contracts', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('supplier_id')
        .notNullable()
        .references('id')
        .inTable('suppliers')
        .onDelete('CASCADE')
      table.string('title').notNullable()
      table.text('description').notNullable()
      table.date('start_date').notNullable()
      table.date('end_date').notNullable()
      table.string('status').notNullable()
      table.text('terms').notNullable()
      table.decimal('commission_rate', 10, 4).nullable()
      table.jsonb('negotiated_rates').nullable()
      table.string('document_url').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      table.index(['supplier_id'])
      table.index(['status'])
    })

    this.schema.createTable('supplier_payments', (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('gen_random_uuid()').knexQuery)
      table
        .uuid('supplier_id')
        .notNullable()
        .references('id')
        .inTable('suppliers')
        .onDelete('CASCADE')
      table
        .uuid('contract_id')
        .nullable()
        .references('id')
        .inTable('supplier_contracts')
        .onDelete('SET NULL')
      table.integer('amount').notNullable()
      table.string('currency').notNullable().defaultTo('EUR')
      table.text('description').notNullable()
      table.date('due_date').notNullable()
      table.date('paid_date').nullable()
      table.string('status').notNullable()
      table.string('method').nullable()
      table.string('reference').nullable()
      table.string('invoice_number').nullable()
      table.text('notes').nullable()
      table.index(['supplier_id'])
      table.index(['contract_id'])
      table.index(['status'])
      table.index(['due_date'])
    })
  }

  async down() {
    this.schema.dropTable('supplier_payments')
    this.schema.dropTable('supplier_contracts')
    this.schema.dropTable('suppliers')
  }
}
