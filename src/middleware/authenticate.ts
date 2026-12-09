import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../lib/app-error.js'
import { verifyToken } from '../lib/jwt.js'

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization

  if (!authorization?.startsWith('Bearer ')) {
    throw new AppError('Authentication token is required', 401)
  }

  const token = authorization.slice(7)

  try {
    req.user = verifyToken(token)
    next()
  } catch {
    throw new AppError('Authentication token is invalid or expired', 401)
  }
}
