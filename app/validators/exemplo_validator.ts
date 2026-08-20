import z from 'zod'
import { BaseValidator } from './base_validator.js'

type ExemploValidatorShape = {
  name: z.ZodString
  description: z.ZodOptional<z.ZodNullable<z.ZodString>>
}

export default class ExemploValidator extends BaseValidator<ExemploValidatorShape> {
  protected schema: ExemploValidatorShape = {
    name: z.string({ message: 'O nome é obrigatório' }).min(2, 'Deve ter no mínimo 2 caracteres'),
    description: z.string().nullable().optional(),
  }
}
