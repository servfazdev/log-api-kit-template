import Exemplo from '#models/exemplo'
import ExemploValidator from '#validators/exemplo_validator'
import { BaseService } from './base_service.js'

// Exemplo não tem relações, então o service fica minimalista, só ligando model + validator.
// Quando uma entidade nova precisar de indexPreloads/relationSearchFields/relationOrderFields
// (preloads, busca ou ordenação por campos de tabelas relacionadas), veja o padrão de
// referência em app/services/exemplo/ (get.ts, filter.ts, order.ts, search.ts, show.ts).
export default class ExemploService extends BaseService<typeof Exemplo, ExemploValidator> {
  constructor() {
    super(Exemplo, new ExemploValidator())
  }
}
