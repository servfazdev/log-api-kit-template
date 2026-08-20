import { BaseSeeder } from '@adonisjs/lucid/seeders'

// Referência de helper para quando o primeiro seeder de homolog for adicionado:
//
// private async runSeeder(seederPath: string, name: string): Promise<void> {
//   try {
//     const SeederClass = await import(seederPath)
//     const seederInstance = new SeederClass.default()
//     await seederInstance.run()
//     console.log(`${name} executado com sucesso!`)
//   } catch (error) {
//     if (error instanceof Error) {
//       console.error(`Erro ao executar ${name}:`, error.message)
//     }
//     throw error
//   }
// }

export default class MainSeeder extends BaseSeeder {
  async run(): Promise<void> {
    // Adicione aqui os seeders com dados de amostra para o ambiente de homologação,
    // respeitando a ordem de dependência entre entidades. Exemplo:
    // await this.runSeeder('./exemplo_seeder.js', 'ExemploSeeder')

    console.log('Todos os seeders de homolog foram executados com sucesso!')
  }
}
