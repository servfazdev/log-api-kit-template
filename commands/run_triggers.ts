import { BaseCommand } from '@adonisjs/core/ace'
import { CommandOptions } from '@adonisjs/core/types/ace'
import db from '@adonisjs/lucid/services/db'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export default class RunTriggers extends BaseCommand {
  static commandName = 'run:triggers'
  static description = 'Execute all SQL trigger files from database/trigger directory'

  static options: CommandOptions = {
    startApp: true,
  }

  /**
   * Execute the command
   */
  async run(): Promise<void> {
    try {
      this.logger.info('Starting trigger execution...')

      const triggerDir = join(process.cwd(), 'database', 'trigger')

      // Ler todos os arquivos da pasta trigger
      const files = await readdir(triggerDir)
      const sqlFiles = files.filter((file) => file.endsWith('.sql'))

      if (sqlFiles.length === 0) {
        this.logger.warning('No SQL files found in database/trigger directory')
        return
      }

      this.logger.info(`Found ${sqlFiles.length} SQL trigger file(s)`)

      // Executar cada arquivo SQL
      for (const file of sqlFiles) {
        const filePath = join(triggerDir, file)
        this.logger.info(`Executing: ${file}`)

        try {
          const sqlContent = await readFile(filePath, 'utf-8')

          // Executar o SQL completo
          await db.rawQuery(sqlContent)

          this.logger.success(`✓ ${file} executed successfully`)
        } catch (error) {
          this.logger.error(`✗ Error executing ${file}: ${error.message}`)
          throw error
        }
      }

      this.logger.success('All triggers executed successfully!')
    } catch (error) {
      this.logger.error(`Failed to execute triggers: ${error.message}`)
      process.exit(1)
    }
  }
}
