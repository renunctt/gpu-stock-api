import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import type { UserRole } from '../db/schema.js'

export type TokenPayload = {
  userId: string
  email: string
  role: UserRole
}

export function createToken(payload: TokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN })
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload
}
