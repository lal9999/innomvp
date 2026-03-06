import { z } from 'zod'
import { protectedProcedure, router } from '@/server/trpc/init'

export const profileRouter = router({
  me: protectedProcedure.query(async ({ ctx }) => {
    const { data, error } = await ctx.supabase
      .from('profiles')
      .select('*')
      .eq('id', ctx.user.id)
      .single()

    if (error) throw error
    return data
  }),

  update: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(50).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from('profiles')
        .update(input)
        .eq('id', ctx.user.id)
        .select()
        .single()

      if (error) throw error
      return data
    }),
})
