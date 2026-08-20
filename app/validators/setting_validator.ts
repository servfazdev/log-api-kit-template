import { z } from 'zod'
import { BaseValidator } from './base_validator.js'

type SettingValidatorShape = {
  appKey: z.ZodString
  appName: z.ZodString
}

export default class SettingValidator extends BaseValidator<SettingValidatorShape> {
  protected schema: SettingValidatorShape = {
    appKey: z
      .string({ message: 'A chave da aplicação é obrigatória' })
      .uuid({ message: 'A chave deve ser um UUID' }),
    appName: z
      .string({ message: 'O nome da aplicação é obrigatório' })
      .min(3, { message: 'Deve ter no mínimo 3 caracteres' }),
  }
}
