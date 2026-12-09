import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import swaggerUi from 'swagger-ui-express'
import { logger } from './config/logger.js'
import { openApiDocument } from './docs/openapi.js'
import { errorHandler } from './middleware/error-handler.js'
import { notFound } from './middleware/not-found.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { gpuRouter } from './modules/gpus/gpu.routes.js'
import { profileRouter } from './modules/profile/profile.routes.js'

export const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json({ limit: '100kb' }))
app.use(pinoHttp({ logger }))
app.use(express.static(new URL('./public', import.meta.url).pathname))

app.get('/api/docs.json', function openApiSchema(_req, res) {
  res.status(200).json(openApiDocument)
})
app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    customSiteTitle: 'GPU Stock API documentation',
    swaggerOptions: { persistAuthorization: true }
  })
)

app.get('/api/health', function healthCheck(_req, res) {
  res.status(200).json({ status: 'ok' })
})

app.use('/api', authRouter)
app.use('/api/profile', profileRouter)
app.use('/api/gpus', gpuRouter)

app.use(notFound)
app.use(errorHandler)
