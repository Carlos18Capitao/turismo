import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('bookings', (table) => {
      table.uuid('user_id').nullable().references('id').inTable('users').onDelete('SET NULL')
      table.index(['user_id'])
    })
  }

  async down() {
    this.schema.alterTable('bookings', (table) => {
      table.dropIndex(['user_id'])
      table.dropColumn('user_id')
    })
  }
}
