import { Router } from 'express'
import registerRoute from './registerRoutes.js'
import loginRoute from './loginRoutes.js'
import appRoute from './appRoutes.js'

const router = Router()

router.use('/api/register', registerRoute)
router.use('/api/login', loginRoute)
router.use('/api/home', appRoute)

export default router