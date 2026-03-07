import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { getStepDef, TIER_LIMITS } from '@/config/steps'
import type { PreviousStepInsight } from '@/components/chat/consensus-sidebar'
import { StepWorkspace } from '@/components/step/step-workspace'
import { isDemo, getDemoProject, DEMO_PROFILE, getDemoStepResults, DEMO_CONVERSATION } from '@/lib/demo'

const DEMO_PROJECT_ID = '00000000-0000-0000-0000-000000000010'

/** Generate a contextual welcome message for a new project entering a step */
function makeWelcomeMessage(projectName: string, projectDesc: string | null, stepDef: ReturnType<typeof getStepDef>) {
  const ctx = projectDesc ? `"${projectName}"（${projectDesc}）` : `"${projectName}"`
  const framework = stepDef.framework ? `使用 **${stepDef.framework}** 框架` : ''
  const content = `欢迎开始第 ${String(stepDef.number).padStart(2, '0')} 步：**${stepDef.nameZh}**！

我们的目标是${stepDef.objectiveZh}。${framework ? `本步骤将${framework}来系统性地进行分析。` : ''}

你的项目是 ${ctx}。让我们围绕这个方向开始探索吧！

首先，请简要介绍一下你对这个领域的理解和你最想解决的问题是什么？

\`\`\`json
{"sub_question_index": 1, "sub_question_completed": false, "consensus_keywords": [], "step_completed": false, "next_prompt": "请介绍你对这个领域的理解"}
\`\`\``
  return [{ role: 'assistant', content }]
}

export const dynamic = 'force-dynamic'

export default async function StepPage({
  params,
}: {
  params: Promise<{ id: string; step: string }>
}) {
  const { id, step } = await params
  const stepNumber = parseInt(step, 10)

  if (isNaN(stepNumber) || stepNumber < 1 || stepNumber > 24) {
    redirect(`/project/${id}`)
  }

  if (isDemo()) {
    // Read project name from cookie (set by client on creation)
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const projectCookie = cookieStore.get(`demo_project_${id}`)
    let nameOverride: string | undefined
    let descOverride: string | undefined
    if (projectCookie) {
      try {
        const info = JSON.parse(decodeURIComponent(projectCookie.value))
        nameOverride = info.name
        descOverride = info.description
      } catch { /* ignore */ }
    }

    const project = getDemoProject(id, nameOverride, descOverride)
    const stepDef = getStepDef(stepNumber)
    const stepResults = getDemoStepResults(id)
    const sr = stepResults.find(s => s.step_number === stepNumber)

    // Only show pre-populated demo conversation for the original demo project
    // For user-created projects, generate a contextual welcome message
    let messages: Array<{ role: string; content: string }>
    if (id === DEMO_PROJECT_ID && stepNumber === 1) {
      messages = DEMO_CONVERSATION.messages
    } else if (id === DEMO_PROJECT_ID) {
      messages = []
    } else {
      messages = makeWelcomeMessage(project.name, project.description, stepDef)
    }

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
      />
    )
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project } = await supabase
    .from('projects')
    .select('id, name, description, current_step')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!project) redirect('/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier, credits')
    .eq('id', user.id)
    .single()

  const tier = (profile?.tier ?? 'free') as keyof typeof TIER_LIMITS
  if (stepNumber > TIER_LIMITS[tier].maxStep) {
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

  const stepDef = getStepDef(stepNumber)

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
    />
  )
}
