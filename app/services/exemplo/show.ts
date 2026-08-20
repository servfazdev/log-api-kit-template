// Referência: quando a entidade precisar de uma regra própria para show() (ex: preloads
// condicionais, cálculo de campos derivados), sobrescreva o método no service real e
// extraia a implementação para uma função exportada aqui, seguindo o padrão usado em
// entidades mais complexas (ex.: activity_category_service.ts + activity_category/show.ts).
//
// export async function showExemplo(props: ShowServiceProps, entityName: string) { ... }
