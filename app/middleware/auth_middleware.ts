import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import { AppError } from '#error/app_error'
import { AuthService } from '#services/auth_service'
import { PermissionService } from '#services/permission_service'
import { inject } from '@adonisjs/core'

@inject()
export default class AuthMiddleware {
  constructor(protected permissionService: PermissionService) {}

  async handle(ctx: HttpContext, next: NextFn) {
    const token = ctx.request.header('Authorization')?.replace('Bearer ', '')

    if (!token) {
      throw new AppError({
        messages: ['Token de autenticação não fornecido.'],
        statusCode: 401,
      })
    }

    const method = ctx.request.method()
    const url = ctx.request.url()

    // Dispara o registro do log em segundo plano — nunca aguardado no caminho
    // de resposta, para não adicionar latência à requisição do usuário.
    const recordAction = (statusCode: number) => {
      AuthService.recordAction(token, { method, url, statusCode }).catch(() => {})
    }

    try {
      const user = await AuthService.validateToken(token, {
        clientIp: ctx.request.ip(),
        clientUserAgent: ctx.request.header('User-Agent') ?? null,
      })
      ctx.user = user
      ctx.userEmail = user.email
      ctx.userName = user.profile?.fullName || user.name || user.email

      const permissions = await this.permissionService.getUserPermissions(token)
      ctx.userPermissions = permissions

      const userActions = await this.permissionService.getUserActionsForRoute(permissions, url)
      ctx.userActions = userActions

      const hasPermission = await this.permissionService.userHasPermission(permissions, url, method)

      if (!hasPermission) {
        throw new AppError({
          messages: ['Acesso negado. Você não tem permissão para executar esta ação.'],
          statusCode: 403,
        })
      }

      // Ação executada — só agora o status real é conhecido.
      const result = await next()
      recordAction(ctx.response.getStatus())
      return result
    } catch (error) {
      if (error instanceof AppError) {
        recordAction(error.statusCode)
        throw error
      }

      const code = (error as NodeJS.ErrnoException).code ?? ''
      const isDbConnectionError =
        ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EPIPE'].includes(code) ||
        code.startsWith('08') || // classe PostgreSQL: connection_exception
        code.startsWith('57P') // classe PostgreSQL: operator_intervention

      if (isDbConnectionError) {
        recordAction(503)
        throw new AppError({
          messages: ['Serviço de banco de dados indisponível. Tente novamente mais tarde.'],
          statusCode: 503,
        })
      }

      console.error('Erro no middleware de autenticação:', error)
      recordAction(401)
      throw new AppError({
        messages: ['Token inválido ou expirado. Por favor, autentique-se novamente.'],
        statusCode: 401,
      })
    }
  }
}
