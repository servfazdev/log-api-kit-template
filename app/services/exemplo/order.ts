import type { RelationOrderConfig } from '#services/base_service'

// Referência: como ordenar pelo campo de uma tabela relacionada (?order=campo_em_questao).
// Importe e atribua em this.relationOrderFields no construtor do service real.
//
// export const relationOrderFields: RelationOrderConfig[] = [
//   {
//     field: 'campo_em_questao',
//     table: 'tabela_relacionada',
//     column: 'name',
//     foreignKey: 'tabela_relacionada_id',
//   },
// ]

export const relationOrderFields: RelationOrderConfig[] = []
