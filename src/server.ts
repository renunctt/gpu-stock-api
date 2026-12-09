import { app } from './app.js'
import { env } from './config/env.js'
import { logger } from './config/logger.js'
import { closeDatabase } from './db/index.js'

const server = app.listen(env.PORT, function onListen() {
  logger.info({ port: env.PORT, environment: env.NODE_ENV }, 'GPU Stock API started')
})

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down')
  server.close(async function closeServer(error) {
    await closeDatabase()

    if (error) {
      logger.error({ error }, 'Server shutdown failed')
      process.exit(1)
    }

    process.exit(0)
  })
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
