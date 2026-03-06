import { z } from 'zod'
import { protectedProcedure, router } from '@/server/trpc/init'
import { TRPCError } from '@trpc/server'
import { GATES } from '@/config/steps'

export const gateRouter = router({
  getByProject: protectedProcedure
    .input(z.object({
      projectId: z.string().uuid(),
      gateNumber: z.number().int().min(1).max(3),
    }))
    .query(async ({ ctx, input }) => {
      // Verify project ownership
      const { data: project } = await ctx.supabase
        .from('projects')
        .select('id, name, description, current_step')
        .eq('id', input.projectId)
        .eq('user_id', ctx.user.id)
        .single()

      if (!project) throw new TRPCError({ code: 'NOT_FOUND', message: '项目不存在' })

      // Get gate decision
      const { data: gate } = await ctx.supabase
        .from('gate_decisions')
        .select('*')
        .eq('project_id', input.projectId)
        .eq('gate_number', input.gateNumber)
        .single()

      if (!gate) throw new TRPCError({ code: 'NOT_FOUND', message: 'Gate不存在' })

      // Get all step results for this gate's scope
      const gateDef = GATES.find(g => g.number === input.gateNumber)!
      const prevGate = GATES.find(g => g.number === input.gateNumber - 1)
      const startStep = prevGate ? prevGate.afterStep + 1 : 1
      const endStep = gateDef.afterStep

      const { data: stepResults } = await ctx.supabase
        .from('step_results')
        .select('*')
        .eq('project_id', input.projectId)
        .gte('step_number', startStep)
        .lte('step_number', endStep)
        .order('step_number', { ascending: true })

      return { project, gate, stepResults: stepResults ?? [], gateDef }
    }),

  decide: protectedProcedure
    .input(z.object({
      projectId: z.string().uuid(),
      gateNumber: z.number().int().min(1).max(3),
      decision: z.enum(['go', 'pivot', 'stop']),
      summary: z.string().min(1).max(2000),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const { data: project } = await ctx.supabase
        .from('projects')
        .select('id')
        .eq('id', input.projectId)
        .eq('user_id', ctx.user.id)
        .single()

      if (!project) throw new TRPCError({ code: 'NOT_FOUND' })

      // Verify gate is ready
      const { data: gate } = await ctx.supabase
        .from('gate_decisions')
        .select('status')
        .eq('project_id', input.projectId)
        .eq('gate_number', input.gateNumber)
        .single()

      if (!gate || gate.status === 'locked') {
        throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Gate 尚未解锁' })
      }

      const newStatus = input.decision === 'stop' ? 'failed' : 'passed'

      const { data, error } = await ctx.supabase
        .from('gate_decisions')
        .update({
          status: newStatus,
          decision_summary: `[${input.decision.toUpperCase()}] ${input.summary}`,
        })
        .eq('project_id', input.projectId)
        .eq('gate_number', input.gateNumber)
        .select()
        .single()

      if (error) throw error

      // If 'stop', archive the project
      if (input.decision === 'stop') {
        await ctx.supabase
          .from('projects')
          .update({ status: 'archived' })
          .eq('id', input.projectId)
      }

      return data
    }),

  saveArtifacts: protectedProcedure
    .input(z.object({
      projectId: z.string().uuid(),
      gateNumber: z.number().int().min(1).max(3),
      artifacts: z.array(z.object({
        type: z.enum(['pdf', 'html', 'png', 'json']),
        name: z.string(),
        data: z.record(z.string(), z.unknown()).optional(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from('gate_decisions')
        .update({
          artifacts: input.artifacts.map((a, i) => ({ ...a, version: i + 1 })),
        })
        .eq('project_id', input.projectId)
        .eq('gate_number', input.gateNumber)
        .select()
        .single()

      if (error) throw error
      return data
    }),
})
