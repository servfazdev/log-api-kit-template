import { BasePolicy } from '@adonisjs/bouncer'
import { AppError } from '#error/app_error'
import { UserRequest, AllowedApp, RouteRequest } from '#types/user'
import SettingService from '#services/setting_service'

export default abstract class BasePolicyCustom extends BasePolicy {
  protected abstract getRoutePath(): string
  protected abstract getEntityName(): string

  async create(user: UserRequest) {
    return this.checkAccess(user, 'create')
  }

  async update(user: UserRequest) {
    return this.checkAccess(user, 'update')
  }

  async delete(user: UserRequest) {
    return this.checkAccess(user, 'delete')
  }

  async view(user: UserRequest) {
    return this.checkAccess(user, 'read')
  }

  private async checkAccess(user: UserRequest, action: string): Promise<boolean> {
    if (!user.permissions) {
      return false
    }

    const settingService = new SettingService()
    const appSetting = await settingService.getSetting()

    const dhoApp = user.permissions.find((app: AllowedApp) => app.uuid === appSetting.appKey)

    if (!dhoApp) {
      return false
    }

    const hasPermission = dhoApp.routes.some(
      (route: RouteRequest) => route.path === this.getRoutePath() && route.actions.includes(action)
    )

    if (!hasPermission) {
      throw new AppError({
        messages: [`Acesso negado: ${action} não permitido para ${this.getEntityName()}`],
        statusCode: 403,
      })
    }

    return true
  }
}
