import type { NextFunction, Request, Response } from 'express'
import type { UserRole } from '../db/schema.js'
import { AppError } from '../lib/app-error.js'

export function authorize(...roles: UserRole[]) {
  return function authorizeRole(req: Request, _res: Response, next: NextFunction) {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError('You do not have permission to perform this action', 403)
    }

    next()
  }
}
