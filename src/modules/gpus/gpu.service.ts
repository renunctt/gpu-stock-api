import { asc, eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { gpus } from '../../db/schema.js'
import { AppError } from '../../lib/app-error.js'
import type { CreateGpuInput, UpdateGpuInput } from './gpu.schema.js'

export async function listGpus() {
  return db.select().from(gpus).orderBy(asc(gpus.brand), asc(gpus.model))
}

export async function getGpu(id: string) {
  const gpu = await db.query.gpus.findFirst({ where: eq(gpus.id, id) })

  if (!gpu) {
    throw new AppError('Graphics card was not found', 404)
  }

  return gpu
}

export async function createGpu(input: CreateGpuInput) {
  const [gpu] = await db.insert(gpus).values(input).returning()

  if (!gpu) {
    throw new AppError('Graphics card could not be created', 500)
  }

  return gpu
}

export async function updateGpu(id: string, input: UpdateGpuInput) {
  const [gpu] = await db
    .update(gpus)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(gpus.id, id))
    .returning()

  if (!gpu) {
    throw new AppError('Graphics card was not found', 404)
  }

  return gpu
}

export async function deleteGpu(id: string) {
  const [gpu] = await db.delete(gpus).where(eq(gpus.id, id)).returning({ id: gpus.id })

  if (!gpu) {
    throw new AppError('Graphics card was not found', 404)
  }
}
