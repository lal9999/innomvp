import { z } from 'zod'
import { protectedProcedure, router } from '@/server/trpc/init'
import { TIER_LIMITS } from '@/config/steps'

export const projectRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const { data, error } = await ctx.supabase
      .from('projects')
      .select('*')
      .eq('user_id', ctx.user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from('projects')
        .select('*, step_results(*), gate_decisions(*)')
        .eq('id', input.id)
        .eq('user_id', ctx.user.id)
        .single()

      if (error) throw error
      return data
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(100),
      description: z.string().max(500).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check tier project limit
      const { data: profile } = await ctx.supabase
        .from('profiles')
        .select('tier')
        .eq('id', ctx.user.id)
        .single()

      const tier = (profile?.tier ?? 'free') as keyof typeof TIER_LIMITS
      const limit = TIER_LIMITS[tier].maxProjects

      const { count } = await ctx.supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', ctx.user.id)
        .eq('status', 'active')

      if ((count ?? 0) >= limit) {
        throw new Error(`当前套餐最多创建 ${limit} 个项目，请升级套餐`)
      }

      const { data, error } = await ctx.supabase
        .from('projects')
        .insert({ user_id: ctx.user.id, name: input.name, description: input.description ?? null })
        .select()
        .single()

      if (error) throw error

      // Initialize step 1 as active
      await ctx.supabase.from('step_results').insert({
        project_id: data.id,
        step_number: 1,
        status: 'active',
      })

      // Initialize gate 1 as locked
      await ctx.supabase.from('gate_decisions').insert([
        { project_id: data.id, gate_number: 1, status: 'locked' },
        { project_id: data.id, gate_number: 2, status: 'locked' },
        { project_id: data.id, gate_number: 3, status: 'locked' },
      ])

      return data
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(1).max(100).optional(),
      description: z.string().max(500).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input
      const { data, error } = await ctx.supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .eq('user_id', ctx.user.id)
        .select()
        .single()

      if (error) throw error
      return data
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const { error } = await ctx.supabase
        .from('projects')
        .delete()
        .eq('id', input.id)
        .eq('user_id', ctx.user.id)

      if (error) throw error
      return { success: true }
    }),
})
