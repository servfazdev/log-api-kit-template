import { BaseSeeder } from '@adonisjs/lucid/seeders'
import app from '@adonisjs/core/services/app'

// Referência de helper para quando o primeiro seeder de dev for adicionado:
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
    if (app.inProduction) {
      console.log('Ambiente de produção detectado. Os seeders de dev não serão executados.')
      return
    }

    // Adicione aqui os seeders de dados fictícios para desenvolvimento/testes locais,
    // respeitando a ordem de dependência entre entidades. Exemplo:
    // await this.runSeeder('./exemplo_dev_seeder.js', 'ExemploDevSeeder')

    console.log('Todos os seeders de dev foram executados com sucesso!')
  }
}
