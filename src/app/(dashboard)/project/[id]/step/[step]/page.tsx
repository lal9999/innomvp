import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { getStepDef, getExpertStepDef, TIER_LIMITS, TIER_FEATURES, type TierName } from '@/config/steps'
import type { StepDef } from '@/config/steps'
import type { PreviousStepInsight } from '@/components/chat/consensus-sidebar'
import { StepWorkspace } from '@/components/step/step-workspace'
import { isDemo, getDemoProject, DEMO_PROFILE, getDemoStepResults, DEMO_CONVERSATION } from '@/lib/demo'

const DEMO_PROJECT_ID = '00000000-0000-0000-0000-000000000010'

export const dynamic = 'force-dynamic'

export default async function StepPage({
  params,
}: {
  params: Promise<{ id: string; step: string }>
}) {
  const { id, step } = await params
  const stepNumber = parseInt(step, 10)

  if (isNaN(stepNumber) || stepNumber < 1) {
    redirect(`/project/${id}`)
  }

  if (isDemo()) {
    // Read project name from cookie (set by client on creation)
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const projectCookie = cookieStore.get(`demo_project_${id}`)
    let nameOverride: string | undefined
    let descOverride: string | undefined
    let projectMode: 'standard' | 'expert' = 'standard'
    if (projectCookie) {
      try {
        const info = JSON.parse(decodeURIComponent(projectCookie.value))
        nameOverride = info.name
        descOverride = info.description
        if (info.mode === 'expert') projectMode = 'expert'
      } catch { /* ignore */ }
    }

    const maxStepForTier = TIER_FEATURES[DEMO_PROFILE.tier as TierName]?.maxStep ?? 4
    const maxStepForMode = projectMode === 'expert' ? 6 : Math.min(24, maxStepForTier)
    if (stepNumber > maxStepForMode) redirect(`/project/${id}`)

    const project = getDemoProject(id, nameOverride, descOverride)
    const stepDef: StepDef = projectMode === 'expert'
      ? (() => {
          const es = getExpertStepDef(stepNumber)
          return { number: es.number, name: es.name, nameZh: es.nameZh, phase: es.phase, framework: es.frameworks.join(' + ') || undefined, objective: es.objective, objectiveZh: es.objectiveZh, subQuestions: es.subQuestions, subQuestionTitles: es.subQuestionTitles }
        })()
      : getStepDef(stepNumber)
    const stepResults = getDemoStepResults(id)
    const sr = stepResults.find(s => s.step_number === stepNumber)

    // Only show pre-populated demo conversation for the original demo project step 1
    // All other scenarios start empty — AI auto-generates opening via system prompt
    const messages: Array<{ role: string; content: string }> =
      id === DEMO_PROJECT_ID && stepNumber === 1 ? DEMO_CONVERSATION.messages : []

    // Build previous step insights
    const previousInsights: PreviousStepInsight[] = stepResults
      .filter(s => s.step_number < stepNumber && s.status === 'done')
      .map(s => {
        const kws = (s.consensus_keywords as Array<{ text: string; confirmed: boolean }>) ?? []
        const confirmed = kws.filter(k => k.confirmed).map(k => k.text)
        const prevDef = getStepDef(s.step_number)
        return { stepNumber: s.step_number, nameZh: prevDef.nameZh, keywords: confirmed }
      })
      .filter(s => s.keywords.length > 0)
    return (
      <StepWorkspace
        project={project}
        stepDef={stepDef}
        stepResultId={sr?.id ?? `demo-sr-${stepNumber}`}
        initialMessages={messages}
        credits={DEMO_PROFILE.credits}
        tier={DEMO_PROFILE.tier}
        previousInsights={previousInsights}
        mode={projectMode}
      />
    )
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project } = await supabase
    .from('projects')
    .select('id, name, description, current_step, mode')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!project) redirect('/dashboard')

  const projectMode = (project as { mode?: string }).mode === 'expert' ? 'expert' as const : 'standard' as const
  const maxStepForMode = projectMode === 'expert' ? 6 : 24
  if (stepNumber > maxStepForMode) redirect(`/project/${id}`)

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier, credits')
    .eq('id', user.id)
    .single()

  const tier = (profile?.tier ?? 'free') as keyof typeof TIER_LIMITS
  if (stepNumber > TIER_LIMITS[tier].maxStep && projectMode !== 'expert') {
    redirect(`/project/${id}`)
  }

  let { data: stepResult } = await supabase
    .from('step_results')
    .select('*')
    .eq('project_id', id)
    .eq('step_number', stepNumber)
    .single()

  if (!stepResult) {
    const { data: newResult } = await supabase
      .from('step_results')
      .insert({ project_id: id, step_number: stepNumber, status: 'active' })
      .select()
      .single()
    stepResult = newResult
  }

  let existingMessages: Array<{ role: string; content: string }> = []
  if (stepResult) {
    const { data: conversation } = await supabase
      .from('conversation_logs')
      .select('messages')
      .eq('step_result_id', stepResult.id)
      .single()
    if (conversation?.messages) {
      existingMessages = conversation.messages as Array<{ role: string; content: string }>
    }
  }

  const stepDef: StepDef = projectMode === 'expert'
    ? (() => {
        const es = getExpertStepDef(stepNumber)
        return { number: es.number, name: es.name, nameZh: es.nameZh, phase: es.phase, framework: es.frameworks.join(' + ') || undefined, objective: es.objective, objectiveZh: es.objectiveZh, subQuestions: es.subQuestions, subQuestionTitles: es.subQuestionTitles }
      })()
    : getStepDef(stepNumber)

  // Query previous step insights for context memory
  let previousInsights: PreviousStepInsight[] = []
  if (stepNumber > 1) {
    const { data: prevResults } = await supabase
      .from('step_results')
      .select('step_number, consensus_keywords')
      .eq('project_id', id)
      .eq('status', 'done')
      .lt('step_number', stepNumber)
      .order('step_number')
    if (prevResults) {
      previousInsights = prevResults
        .map(s => {
          const kws = (s.consensus_keywords as Array<{ text: string; confirmed: boolean }>) ?? []
          const confirmed = kws.filter(k => k.confirmed).map(k => k.text)
          const prevDef = getStepDef(s.step_number)
          return { stepNumber: s.step_number, nameZh: prevDef.nameZh, keywords: confirmed }
        })
        .filter(s => s.keywords.length > 0)
    }
  }

  return (
    <StepWorkspace
      project={project}
      stepDef={stepDef}
      stepResultId={stepResult?.id ?? ''}
      initialMessages={existingMessages}
      credits={profile?.credits ?? 0}
      tier={tier}
      previousInsights={previousInsights}
      mode={projectMode}
    />
  )
}
