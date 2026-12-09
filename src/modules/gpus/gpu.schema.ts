import { z } from 'zod'

export const gpuIdSchema = z.uuid()

export const createGpuSchema = z.object({
  brand: z.string().trim().min(1).max(50),
  model: z.string().trim().min(1).max(100),
  memoryGb: z.number().int().positive().max(128),
  price: z.number().nonnegative().max(10000000),
  stock: z.number().int().nonnegative(),
  description: z.string().trim().max(1000).nullable().optional()
})

export const updateGpuSchema = createGpuSchema
  .partial()
  .refine(value => Object.keys(value).length > 0, {
    message: 'At least one field is required'
  })

export type CreateGpuInput = z.infer<typeof createGpuSchema>
export type UpdateGpuInput = z.infer<typeof updateGpuSchema>
