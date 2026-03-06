import { initTRPC, TRPCError } from '@trpc/server'
import { createServerSupabase } from '@/lib/supabase/server'
import superjson from 'superjson'

export async function createContext() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  return { supabase, user }
}

export type Context = Awaited<ReturnType<typeof createContext>>

const t = initTRPC.context<Context>().create({
  transformer: superjson,
})

export const router = t.router
export const publicProcedure = t.procedure

export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: '请先登录' })
  }
  return next({ ctx: { ...ctx, user: ctx.user } })
})
