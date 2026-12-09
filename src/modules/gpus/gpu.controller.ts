import type { Request, Response } from 'express'
import { createGpuSchema, gpuIdSchema, updateGpuSchema } from './gpu.schema.js'
import {
  createGpu as createGpuRecord,
  deleteGpu as deleteGpuRecord,
  getGpu as getGpuRecord,
  listGpus as listGpuRecords,
  updateGpu as updateGpuRecord
} from './gpu.service.js'

export async function listGpus(_req: Request, res: Response) {
  const items = await listGpuRecords()
  res.status(200).json({ items, count: items.length })
}

export async function getGpu(req: Request, res: Response) {
  const id = gpuIdSchema.parse(req.params.id)
  const gpu = await getGpuRecord(id)
  res.status(200).json(gpu)
}

export async function createGpu(req: Request, res: Response) {
  const input = createGpuSchema.parse(req.body)
  const gpu = await createGpuRecord(input)
  res.status(201).json(gpu)
}

export async function updateGpu(req: Request, res: Response) {
  const id = gpuIdSchema.parse(req.params.id)
  const input = updateGpuSchema.parse(req.body)
  const gpu = await updateGpuRecord(id, input)
  res.status(200).json(gpu)
}

export async function deleteGpu(req: Request, res: Response) {
  const id = gpuIdSchema.parse(req.params.id)
  await deleteGpuRecord(id)
  res.status(204).send()
}
