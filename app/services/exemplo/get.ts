import type { PreloadConfig } from '#services/base_service'

// Referência: como declarar preloads para o index() quando a entidade tiver relações.
// Importe e atribua em this.indexPreloads no construtor do service real.
//
// export const indexPreloads: PreloadConfig[] = [
//   { relation: 'tabela_relacionada', fields: ['id', 'name'] },
// ]

export const indexPreloads: PreloadConfig[] = []
