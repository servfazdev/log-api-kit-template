import '@adonisjs/core'
import { AllowedApp, UserRequest } from '../user.d'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    user?: UserRequest
    userEmail?: string
    userName?: string
    userPermissions?: AllowedApp[]
    userActions?: string[]
  }
}
