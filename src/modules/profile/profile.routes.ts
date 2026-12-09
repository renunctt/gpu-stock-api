import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { getProfile } from './profile.controller.js'

export const profileRouter = Router()

profileRouter.get('/', authenticate, getProfile)
