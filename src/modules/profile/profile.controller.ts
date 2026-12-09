import { eq } from 'drizzle-orm'
import type { Request, Response } from 'express'
import { db } from '../../db/index.js'
import { users } from '../../db/schema.js'
import { AppError } from '../../lib/app-error.js'

export async function getProfile(req: Request, res: Response) {
  const user = await db.query.users.findFirst({
    columns: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    },
    where: eq(users.id, req.user!.userId)
  })

  if (!user) {
    throw new AppError('User was not found', 404)
  }

  res.status(200).json(user)
}
