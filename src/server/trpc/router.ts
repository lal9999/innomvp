import { router } from './init'
import { projectRouter } from '@/server/routers/project'
import { profileRouter } from '@/server/routers/profile'
import { gateRouter } from '@/server/routers/gate'

export const appRouter = router({
  project: projectRouter,
  profile: profileRouter,
  gate: gateRouter,
})

export type AppRouter = typeof appRouter
