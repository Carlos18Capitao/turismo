import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'trips'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.jsonb('shared_with_user_ids').notNullable().defaultTo('[]')
      table.string('shared_with_summary', 512).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('shared_with_user_ids')
      table.dropColumn('shared_with_summary')
    })
  }
}
