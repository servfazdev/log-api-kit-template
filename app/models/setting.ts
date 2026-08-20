import { beforeCreate, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import { BaseModel } from './base_model.js'

export default class Setting extends BaseModel {
  static entityName: string

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare appKey: string

  @column()
  declare appName: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime

  @beforeCreate()
  static assignUuid() {}
}
