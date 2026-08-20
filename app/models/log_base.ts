import { column } from '@adonisjs/lucid/orm'
import { BaseModel } from './base_model.js'

export default class Log extends BaseModel {
  static table = 'base_logs'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare action: string

  @column()
  declare description: string

  @column({ columnName: 'table_name' })
  declare tableName: string

  @column()
  declare status: boolean

  @column()
  declare ip: string

  @column({ columnName: 'profile_name' })
  declare profileName: string

  @column({ columnName: 'profile_id' })
  declare profileId: string

  @column({ columnName: 'error_message' })
  declare errorMessage: string | null
}
