import bcrypt from 'bcrypt'
import { logger } from '../config/logger.js'
import { env } from '../config/env.js'
import { closeDatabase, db } from '../db/index.js'
import { users } from '../db/schema.js'

async function createAdmin() {
  if (!env.ADMIN_NAME || !env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set')
  }

  const email = env.ADMIN_EMAIL.toLowerCase()
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12)

  const [admin] = await db
    .insert(users)
    .values({
      name: env.ADMIN_NAME,
      email,
      passwordHash,
      role: 'admin'
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: env.ADMIN_NAME,
        passwordHash,
        role: 'admin',
        updatedAt: new Date()
      }
    })
    .returning({ id: users.id, email: users.email, role: users.role })

  logger.info({ admin }, 'Administrator account is ready')
}

try {
  await createAdmin()
} catch (error) {
  logger.error({ error }, 'Administrator account could not be created')
  process.exitCode = 1
} finally {
  await closeDatabase()
}
