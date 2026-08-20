import { AppError } from '#error/app_error'
import Setting from '#models/setting'
import SettingValidator from '#validators/setting_validator'
import { BaseService } from './base_service.js'

export default class SettingService extends BaseService<typeof Setting, SettingValidator> {
  constructor() {
    super(Setting, new SettingValidator())
  }

  async getSetting() {
    const setting = await this.model.query().first()

    if (!setting) {
      throw new AppError({
        messages: ['Chave no app ainda não registrada'],
        statusCode: 404,
      })
    }

    return setting
  }
}
