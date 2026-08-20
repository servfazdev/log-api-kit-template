import { beforeCreate, BaseModel, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import { v4 as uuidV4 } from 'uuid'

export default class SeedHistory extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare uuid: string

  @column()
  declare seeder_name: string

  @column()
  declare created_at: DateTime

  @beforeCreate()
  static assignUuid(model: SeedHistory) {
    if (!model.uuid) {
      model.uuid = uuidV4()
    }
  }
}
