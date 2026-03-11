import { streamText, convertToModelMessages, type UIMessage } from 'ai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createServerSupabase } from '@/lib/supabase/server'
import { getStepDef, getExpertStepDef, CREDIT_COSTS, TIER_LIMITS, TIER_FEATURES, type TierName } from '@/config/steps'
import { getStepPrompt } from '@/config/prompts'
import { buildStepSystemPrompt, type AiMode } from '@/config/prompts/base'
import { isDemo, DEMO_PROFILE, getDemoProject } from '@/lib/demo'

const claude = createAnthropic({
  apiKey: process.env.INNOLAB_ANTHROPIC_API_KEY ?? '',
  baseURL: process.env.INNOLAB_ANTHROPIC_BASE_URL,
})

const minimax = createAnthropic({
  apiKey: process.env.INNOLAB_MINIMAX_API_KEY ?? '',
  baseURL: 'https://api.minimaxi.com/anthropic/v1',
})

function getModel(model: 'claude' | 'minimax') {
  if (model === 'claude') {
    return claude('claude-sonnet-4-20250514')
  }
  return minimax('MiniMax-Text-01')
}

export async function POST(req: Request) {
  const body = await req.json()
  const { messages, projectId, stepNumber, model = 'minimax', mode = 'coach' } = body as {
    messages: UIMessage[]
    projectId: string
    stepNumber: number
    model?: 'claude' | 'minimax'
    mode?: AiMode
  }

  let projectName = ''
  let projectDescription = ''
  let credits = 88
  let tier = 'premium'
  let projectMode: 'standard' | 'expert' = 'standard'

  if (isDemo()) {
    // Demo mode: skip auth, use mock data with cookie fallback for project name
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const projectCookie = cookieStore.get(`demo_project_${projectId}`)
    let nameOverride: string | undefined
    let descOverride: string | undefined
    if (projectCookie) {
      try {
        const info = JSON.parse(decodeURIComponent(projectCookie.value))
        nameOverride = info.name
        descOverride = info.description
        if (info.mode === 'expert') projectMode = 'expert'
      } catch { /* ignore */ }
    }
    const project = getDemoProject(projectId, nameOverride, descOverride)
    projectName = project.name
    projectDescription = project.description ?? ''
    credits = DEMO_PROFILE.credits
    tier = DEMO_PROFILE.tier

    // Enforce tier limits in demo mode too
    const demoTierFeatures = TIER_FEATURES[tier as TierName]
    if (demoTierFeatures) {
      if (stepNumber > TIER_LIMITS[tier as keyof typeof TIER_LIMITS].maxStep) {
        return new Response('Step locked for your tier', { status: 403 })
      }
      if (!(demoTierFeatures.allowedModels as readonly string[]).includes(model)) {
        return new Response('Model not available for your tier', { status: 403 })
      }
      if (mode === 'consultant' && !demoTierFeatures.consultantMode) {
        return new Response('Consultant mode not available for your tier', { status: 403 })
      }
    }
  } else {
    // Real mode: Supabase auth
    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return new Response('Unauthorized', { status: 401 })

    const { data: project } = await supabase
      .from('projects')
      .select('id, name, description, mode')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single()

    if (!project) return new Response('Project not found', { status: 404 })
    projectName = project.name
    projectDescription = project.description ?? ''
    if ((project as { mode?: string }).mode === 'expert') projectMode = 'expert'

    const { data: profile } = await supabase
      .from('profiles')
      .select('tier, credits')
      .eq('id', user.id)
      .single()

    credits = profile?.credits ?? 0
    tier = profile?.tier ?? 'free'

    // Check tier step limit
    if (stepNumber > TIER_LIMITS[tier as keyof typeof TIER_LIMITS].maxStep) {
      return new Response('Step locked for your tier', { status: 403 })
    }

    // Check model allowed for tier
    const tierFeatures = TIER_FEATURES[tier as TierName]
    if (tierFeatures && !(tierFeatures.allowedModels as readonly string[]).includes(model)) {
      return new Response('Model not available for your tier', { status: 403 })
    }

    // Check consultant mode allowed for tier
    if (mode === 'consultant' && tierFeatures && !tierFeatures.consultantMode) {
      return new Response('Consultant mode not available for your tier', { status: 403 })
    }

    // Check credits
    const cost = CREDIT_COSTS[model]
    if (credits < cost) {
      return new Response('Insufficient credits', { status: 402 })
    }

    // Deduct credits on first user message
    const isFirstMessage = messages.filter(m => m.role === 'user').length === 1
    if (isFirstMessage) {
      await supabase
        .from('profiles')
        .update({ credits: credits - cost })
        .eq('id', user.id)
    }
  }

  // Build system prompt with previous step context
  const stepDef = projectMode === 'expert'
    ? (() => {
        const es = getExpertStepDef(stepNumber)
        return { number: es.number, name: es.name, nameZh: es.nameZh, phase: es.phase, framework: es.frameworks.join(' + ') || undefined, objective: es.objective, objectiveZh: es.objectiveZh, subQuestions: es.subQuestions, subQuestionTitles: es.subQuestionTitles }
      })()
    : getStepDef(stepNumber)
  const stepPrompt = getStepPrompt(stepNumber, stepDef.nameZh, stepDef.framework, stepDef.objectiveZh, projectMode)
  const projectContext = `项目名称：${projectName}\n${projectDescription ? `项目描述：${projectDescription}` : ''}`

  // Query previous step consensus keywords for context memory
  let previousStepContext = ''
  if (stepNumber > 1) {
    try {
      if (isDemo()) {
        // Demo mode: build from demo data
        const { getDemoStepResults } = await import('@/lib/demo')
        const prevResults = getDemoStepResults(projectId)
          .filter(sr => sr.step_number < stepNumber && (sr.status === 'done' || sr.status === 'active'))
        if (prevResults.length > 0) {
          previousStepContext = prevResults.map(sr => {
            const kws = (sr.consensus_keywords as Array<{ text: string; confirmed: boolean }>) ?? []
            if (kws.length === 0) return null
            const prevDef = projectMode === 'expert' ? getExpertStepDef(sr.step_number) : getStepDef(sr.step_number)
            const kwTexts = kws.map(k => k.confirmed ? `[已确认] ${k.text}` : k.text)
            return `- 第${String(sr.step_number).padStart(2, '0')}步 ${prevDef.nameZh}（${prevDef.objectiveZh}）：${kwTexts.join('、')}`
          }).filter(Boolean).join('\n')
        }
      } else {
        const supabase = await createServerSupabase()
        const { data: prevResults } = await supabase
          .from('step_results')
          .select('step_number, consensus_keywords, status')
          .eq('project_id', projectId)
          .in('status', ['done', 'active'])
          .lt('step_number', stepNumber)
          .order('step_number')
        if (prevResults && prevResults.length > 0) {
          previousStepContext = prevResults.map(sr => {
            const kws = (sr.consensus_keywords as Array<{ text: string; confirmed: boolean }>) ?? []
            if (kws.length === 0) return null
            const prevDef = projectMode === 'expert' ? getExpertStepDef(sr.step_number) : getStepDef(sr.step_number)
            const kwTexts = kws.map(k => k.confirmed ? `[已确认] ${k.text}` : k.text)
            return `- 第${String(sr.step_number).padStart(2, '0')}步 ${prevDef.nameZh}（${prevDef.objectiveZh}）：${kwTexts.join('、')}`
          }).filter(Boolean).join('\n')
        }
      }
    } catch {
      // Non-critical, proceed without previous context
    }
  }

  const systemPrompt = buildStepSystemPrompt(stepPrompt, projectContext, {
    mode,
    previousStepContext: previousStepContext || undefined,
  })

  // Convert UI messages (parts format) to model messages (content format)
  const modelMessages = await convertToModelMessages(messages)

  // Stream response with selected model
  const result = streamText({
    model: getModel(model),
    system: systemPrompt,
    messages: modelMessages,
    maxOutputTokens: 2000,
    temperature: 0.7,
  })

  return result.toUIMessageStreamResponse()
}
