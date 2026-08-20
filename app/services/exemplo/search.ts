import type { RelationSearchConfig } from '#services/base_service'

// Referência: como incluir campos de tabelas relacionadas na busca fuzzy (?search=).
// Importe e atribua em this.relationSearchFields no construtor do service real.
//
// export const relationSearchFields: RelationSearchConfig[] = [
//   { relation: 'tabela_relacionada', columns: ['name'] },
// ]

export const relationSearchFields: RelationSearchConfig[] = []
