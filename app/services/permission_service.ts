// app/services/permission_service.ts
import env from '#start/env'
import { AppError } from '#error/app_error'
import type { AllowedApp, RouteRequest } from '#types/user'
import SettingService from './setting_service.js'

export class PermissionService {
  protected settingService: SettingService

  constructor() {
    this.settingService = new SettingService()
  }

  async getUserPermissions(token: string): Promise<AllowedApp[]> {
    const response = await fetch(`${env.get('SERVAUTH_URL')}/profiles/permissions`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new AppError({
        messages: ['Erro ao verificar permissões'],
        statusCode: 500,
      })
    }

    const { allowedApps } = (await response.json()) as { allowedApps: AllowedApp[] }
    return allowedApps
  }

  private matchRoute(routes: RouteRequest[], cleanPath: string): RouteRequest | undefined {
    const exact = routes.find((r) => !r.path.includes(':') && r.path === cleanPath)
    if (exact) return exact

    return routes.find((route) => {
      if (!route.path.includes(':')) return false

      const routeSegments = route.path.split('/')
      const pathSegments = cleanPath.split('/')

      if (routeSegments.length !== pathSegments.length) {
        const routeBase = route.path.split('/:')[0]
        return cleanPath.startsWith(routeBase)
      }

      return routeSegments.every((segment: string, index: number) => {
        if (segment.startsWith(':')) return true
        return segment === pathSegments[index]
      })
    })
  }

  async userHasPermission(
    allowedApps: AllowedApp[],
    path: string,
    method: string
  ): Promise<boolean> {
    const actionMap: Record<string, string> = {
      GET: 'read',
      POST: 'create',
      PUT: 'update',
      PATCH: 'update',
      DELETE: 'delete',
    }

    const requiredAction = actionMap[method]
    if (!requiredAction) return false

    const appSetting = await this.settingService.getSetting()

    const app = allowedApps.find((a) => a.uuid === appSetting.appKey)

    if (!app) return false

    const cleanPath = path.replace('/api/v1', '')

    const matchedRoute = this.matchRoute(app.routes, cleanPath)

    if (!matchedRoute) {
      throw new AppError({
        messages: ['Rota não registrada na aplicação.'],
        statusCode: 403,
      })
    }

    return matchedRoute.actions.some(
      (a) => a === requiredAction || a.endsWith(':' + requiredAction)
    )
  }

  async userHasAction(allowedApps: AllowedApp[], path: string, action: string): Promise<boolean> {
    const appSetting = await this.settingService.getSetting()

    const app = allowedApps.find((a) => a.uuid === appSetting.appKey)
    if (!app) {
      throw new AppError({
        messages: ['Sem permissão a apliacação'],
        statusCode: 401,
      })
    }

    return app.routes.some((route) => {
      const cleanPath = path.replace('/api/v1', '')
      const matchesAction = (actions: string[]) =>
        actions.some((a) => a === action || a.endsWith(':' + action))

      if (route.path.includes(':')) {
        const routeBase = route.path.split('/:')[0]
        const pathBase = cleanPath.split('/').slice(0, -1).join('/')
        return routeBase === pathBase && matchesAction(route.actions)
      }

      return route.path === cleanPath && matchesAction(route.actions)
    })
  }

  async getUserActionsForRoute(allowedApps: AllowedApp[], path: string): Promise<string[]> {
    const appSetting = await this.settingService.getSetting()

    const app = allowedApps.find((a) => a.uuid === appSetting.appKey)

    if (!app) return []

    const cleanPath = path.replace('/api/v1', '')
    const route = this.matchRoute(app.routes, cleanPath)

    return route?.actions ?? []
  }
}
