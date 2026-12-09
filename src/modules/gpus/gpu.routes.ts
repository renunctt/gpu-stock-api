import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { authorize } from '../../middleware/authorize.js'
import { createGpu, deleteGpu, getGpu, listGpus, updateGpu } from './gpu.controller.js'

export const gpuRouter = Router()

gpuRouter.get('/', listGpus)
gpuRouter.get('/:id', getGpu)
gpuRouter.post('/', authenticate, authorize('admin'), createGpu)
gpuRouter.put('/:id', authenticate, authorize('admin'), updateGpu)
gpuRouter.delete('/:id', authenticate, authorize('admin'), deleteGpu)
