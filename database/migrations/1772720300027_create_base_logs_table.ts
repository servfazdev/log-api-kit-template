import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'base_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('action', 50).notNullable()
      table.text('description').nullable()
      table.string('table_name', 255).notNullable().defaultTo('')
      table.boolean('status').notNullable().defaultTo(true)
      table.string('ip', 100).nullable()
      table.string('profile_name', 255).nullable()
      table.text('profile_id').nullable()
      table.text('error_message').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
