import bcrypt from 'bcrypt'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { users } from '../../db/schema.js'
import { AppError } from '../../lib/app-error.js'
import { createToken } from '../../lib/jwt.js'
import type { LoginInput, RegisterInput } from './auth.schema.js'

const passwordRounds = 12

function toPublicUser(user: typeof users.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  }
}

export async function registerUser(input: RegisterInput) {
  if (input.role === 'admin') {
    throw new AppError('Admin role cannot be assigned through public registration', 400)
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, input.email)
  })

  if (existingUser) {
    throw new AppError('Email is already registered', 400)
  }

  const passwordHash = await bcrypt.hash(input.password, passwordRounds)
  const [user] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'customer'
    })
    .returning()

  if (!user) {
    throw new AppError('User could not be created', 500)
  }

  return toPublicUser(user)
}

export async function loginUser(input: LoginInput) {
  const user = await db.query.users.findFirst({
    where: eq(users.email, input.email)
  })

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 401)
  }

  const token = createToken({
    userId: user.id,
    email: user.email,
    role: user.role
  })

  return { token, user: toPublicUser(user) }
}
