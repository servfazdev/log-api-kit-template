import * as jsonwebtoken from 'jsonwebtoken'
import { UserRequest } from '../user.d.ts'

declare module 'jsonwebtoken' {
  export interface JwtPayload {
    user?: UserRequest
    userEmail?: string
  }
}
