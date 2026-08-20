import { column } from '@adonisjs/lucid/orm'
import { BaseModel } from './base_model.js'

export default class Exemplo extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare uuid: string

  @column()
  declare name: string

  @column()
  declare description: string | null
}
