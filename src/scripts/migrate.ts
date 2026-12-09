import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { logger } from '../config/logger.js'
import { closeDatabase, db } from '../db/index.js'

async function runMigrations() {
  try {
    await migrate(db, { migrationsFolder: './drizzle' })
    logger.info('Database migrations completed')
  } catch (error) {
    logger.error({ error }, 'Database migration failed')
    process.exitCode = 1
  } finally {
    await closeDatabase()
  }
}

await runMigrations()
