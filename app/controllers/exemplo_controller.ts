import ExemploService from '#services/exemplo_service'
import { BaseController } from './base_controller.js'

export default class ExemploController extends BaseController<ExemploService> {
  constructor() {
    super(new ExemploService())
  }
}
