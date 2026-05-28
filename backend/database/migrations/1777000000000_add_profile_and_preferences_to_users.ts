import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Flexible user profile fields used by the frontend (address, documents, etc.)
      table.jsonb('profile').nullable()
      table.jsonb('preferences').notNullable().defaultTo('{}')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('preferences')
      table.dropColumn('profile')
    })
  }
}
