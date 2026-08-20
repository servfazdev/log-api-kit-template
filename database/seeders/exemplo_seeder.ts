import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Exemplo from '#models/exemplo'
import SeedHistory from '#models/seed_history'

export default class ExemploSeeder extends BaseSeeder {
  async run() {
    const seederName = 'exemplo_seeder'
    const alreadyExists = await SeedHistory.findBy('seeder_name', seederName)

    if (alreadyExists) {
      console.log(`${seederName} já executado anteriormente`)
      return
    }

    await Exemplo.createMany([{ name: 'Nome teste', description: 'Apenas teste' }])

    await SeedHistory.create({ seeder_name: seederName })
    console.log('Exemplo seeded successfully!')
  }
}
