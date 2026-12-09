import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'
import { logger } from '../config/logger.js'
import { AppError } from '../lib/app-error.js'

export const errorHandler: ErrorRequestHandler = function handleError(err, req, res, _next) {
  void _next

  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed',
      errors: err.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    })
    return
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
      details: err.details
    })
    return
  }

  logger.error({ err, method: req.method, path: req.path }, 'Unhandled request error')
  res.status(500).json({ message: 'Internal server error' })
}
