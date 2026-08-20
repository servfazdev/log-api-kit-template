// app/services/auth_service.ts
import env from '#start/env'
import type { UserRequest } from '#types/user'

export type ValidateTokenContext = {
  /** IP original do cliente (para forwarding ao auth) */
  clientIp?: string | null
  /** User-Agent original do cliente */
  clientUserAgent?: string | null
}

export type RecordActionData = {
  method: string
  url: string
  statusCode: number
}

function authHeaders(token: string): Record<string, string> {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    // Identificação da app
    'X-App-Key': env.get('APPKEY'),
    'X-App-Name': env.get('APPNAME'),
  }
}

export class AuthService {
  static async validateToken(token: string, context?: ValidateTokenContext): Promise<UserRequest> {
    const headers = authHeaders(token)

    if (context?.clientIp) headers['X-Forwarded-For'] = context.clientIp
    if (context?.clientUserAgent) headers['X-Client-User-Agent'] = context.clientUserAgent

    const response = await fetch(`${env.get('SERVAUTH_URL')}/auth/validate`, {
      method: 'POST',
      headers,
    })

    if (!response.ok) {
      throw new Error('Token inválido')
    }

    const { user } = (await response.json()) as { user: UserRequest }
    return user
  }

  /**
   * Registra, de forma assíncrona, o resultado (status real) de uma ação já
   * executada. Deve ser chamado sem `await` no caminho de resposta — uma
   * falha aqui não pode afetar a requisição original do usuário.
   */
  static async recordAction(token: string, data: RecordActionData): Promise<void> {
    await fetch(`${env.get('SERVAUTH_URL')}/logs/applications/record`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    })
  }
}
