import Log from '#models/log_base'
import { LogParams } from '../interface/base_logs_interface.js'

export type { LogAction } from '../interface/base_logs_interface.js'

export class LogService {
  /**
   * Registra um log de operação no banco de dados.
   * Deve ser chamado via fire-and-forget para não bloquear a operação principal.
   *
   * @example
   * LogService.register({ ... }).catch((err) => console.error('Erro ao registrar log:', err))
   */
  static async register(params: LogParams): Promise<void> {
    await Log.create({
      action: params.action,
      description: params.description,
      tableName: params.tableName,
      status: params.status,
      ip: params.ip,
      profileName: params.profileName,
      profileId: params.profileId,
      errorMessage: params.errorMessage || null,
    })
  }
}
