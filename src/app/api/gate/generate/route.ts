import { generateObject } from 'ai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { z } from 'zod'
import { createServerSupabase } from '@/lib/supabase/server'
import { GATES, STEPS, CREDIT_COSTS } from '@/config/steps'
import { isDemo, getDemoProject, getDemoStepResults } from '@/lib/demo'

const claude = createAnthropic({
  apiKey: process.env.INNOLAB_ANTHROPIC_API_KEY ?? '',
  baseURL: process.env.INNOLAB_ANTHROPIC_BASE_URL,
})
const minimax = createAnthropic({
  apiKey: process.env.INNOLAB_MINIMAX_API_KEY ?? '',
  baseURL: 'https://api.minimaxi.com/anthropic/v1',
})

// ─── Gate 1 Schema ─────────────────────────
const gate1ArtifactSchema = z.object({
  opportunityMap: z.object({
    title: z.string(),
    axes: z.object({ x: z.string(), y: z.string() }),
    opportunities: z.array(z.object({
      name: z.string(),
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(100),
      size: z.enum(['small', 'medium', 'large']),
      description: z.string(),
    })),
  }),
  conceptCard: z.object({
    oneLiner: z.string(),
    targetUser: z.string(),
    corePain: z.string(),
    solution: z.string(),
    differentiation: z.string(),
    analogy: z.string(),
  }),
  valueCanvas: z.object({
    customerJobs: z.array(z.string()),
    pains: z.array(z.string()),
    gains: z.array(z.string()),
    products: z.array(z.string()),
    painRelievers: z.array(z.string()),
    gainCreators: z.array(z.string()),
  }),
  stepSummaries: z.array(z.object({
    stepNumber: z.number(),
    title: z.string(),
    keyInsight: z.string(),
    topKeywords: z.array(z.string()),
  })),
})

// ─── Gate 2 Schema ─────────────────────────
const gate2ArtifactSchema = z.object({
  prd: z.object({
    productName: z.string(),
    oneLiner: z.string(),
    targetUser: z.string(),
    problemStatement: z.string(),
    proposedSolution: z.string(),
    mvpScope: z.object({
      mustHave: z.array(z.string()),
      shouldHave: z.array(z.string()),
      wontHave: z.array(z.string()),
    }),
    successMetrics: z.array(z.object({
      metric: z.string(),
      target: z.string(),
      timeframe: z.string(),
    })),
    risks: z.array(z.object({
      risk: z.string(),
      mitigation: z.string(),
    })),
  }),
  journeyMap: z.object({
    persona: z.string(),
    stages: z.array(z.object({
      name: z.string(),
      touchpoints: z.array(z.string()),
      actions: z.array(z.string()),
      emotions: z.enum(['delighted', 'happy', 'neutral', 'frustrated', 'angry']),
      painPoints: z.array(z.string()),
      opportunities: z.array(z.string()),
    })),
    momentOfTruth: z.string(),
  }),
  siteMap: z.object({
    pages: z.array(z.object({
      name: z.string(),
      path: z.string(),
      description: z.string(),
      children: z.array(z.string()).optional(),
    })),
    coreFlow: z.array(z.string()),
  }),
  experimentPlan: z.object({
    hypotheses: z.array(z.object({
      hypothesis: z.string(),
      experiment: z.string(),
      metric: z.string(),
      successCriteria: z.string(),
      priority: z.enum(['P0', 'P1', 'P2']),
    })),
    timeline: z.string(),
  }),
  stepSummaries: z.array(z.object({
    stepNumber: z.number(),
    title: z.string(),
    keyInsight: z.string(),
    topKeywords: z.array(z.string()),
  })),
})

// ─── Gate 3 Schema ─────────────────────────
const gate3ArtifactSchema = z.object({
  iterationPrd: z.object({
    version: z.string(),
    pivotDecision: z.enum(['persevere', 'pivot']),
    pivotReason: z.string().optional(),
    updatedOneLiner: z.string(),
    updatedScope: z.object({
      keep: z.array(z.string()),
      add: z.array(z.string()),
      remove: z.array(z.string()),
    }),
    nextMilestones: z.array(z.object({
      milestone: z.string(),
      deadline: z.string(),
      owner: z.string(),
    })),
  }),
  pmfReport: z.object({
    seanEllisScore: z.number(),
    pmfStage: z.enum(['pre-pmf', 'approaching', 'achieved', 'exceeded']),
    retentionD1: z.number(),
    retentionD7: z.number(),
    retentionD30: z.number(),
    nps: z.number(),
    topFeedbackThemes: z.array(z.string()),
    keyLearnings: z.array(z.string()),
  }),
  businessCanvas: z.object({
    customerSegments: z.array(z.string()),
    valueProposition: z.string(),
    channels: z.array(z.string()),
    customerRelationships: z.array(z.string()),
    revenueStreams: z.array(z.string()),
    keyResources: z.array(z.string()),
    keyActivities: z.array(z.string()),
    keyPartners: z.array(z.string()),
    costStructure: z.array(z.string()),
    unitEconomics: z.object({
      cac: z.string(),
      ltv: z.string(),
      margin: z.string(),
      paybackPeriod: z.string(),
    }),
  }),
  growthFlywheel: z.object({
    engineType: z.enum(['paid', 'viral', 'sticky', 'content']),
    loop: z.array(z.object({
      step: z.string(),
      metric: z.string(),
      target: z.string(),
    })),
    leveragePoint: z.string(),
    experiments: z.array(z.object({
      name: z.string(),
      iceScore: z.number(),
      description: z.string(),
    })),
  }),
  stepSummaries: z.array(z.object({
    stepNumber: z.number(),
    title: z.string(),
    keyInsight: z.string(),
    topKeywords: z.array(z.string()),
  })),
})

// ─── Gate-specific prompts ─────────────────
const GATE_PROMPTS: Record<number, string> = {
  1: `请生成：
1. 机会全景图 (opportunityMap) — 用坐标系标注各机会点
2. 概念卡片 (conceptCard) — 一句话概念 + 核心要素
3. 价值画布 (valueCanvas) — VPC 六要素
4. 各步骤摘要 (stepSummaries) — 每步的核心洞察

确保内容基于用户实际的共识关键词，不要凭空编造。如果某步骤没有关键词，标注"用户未完成该步骤"。`,

  2: `请生成：
1. PRD 产品需求文档 (prd) — 产品名+一句话+目标用户+问题陈述+方案+MVP范围(MoSCoW)+成功指标+风险
2. 用户旅程图 (journeyMap) — 用户画像+5阶段(认知→考虑→首次使用→持续使用→推荐)×(触点+行为+情绪+痛点+机会)+啊哈时刻
3. 信息架构图 (siteMap) — 核心页面列表(名称+路径+描述+子页面)+核心流程路径
4. 实验计划 (experimentPlan) — 假设列表(假设+实验+指标+成功标准+优先级P0/P1/P2)+时间线
5. 各步骤摘要 (stepSummaries) — 每步的核心洞察

确保内容基于用户实际的共识关键词，不要凭空编造。如果某步骤没有关键词，标注"用户未完成该步骤"。`,

  3: `请生成：
1. 迭代PRD (iterationPrd) — 版本号+Pivot/Persevere决策+原因+更新后一句话+范围变更(保留/新增/删除)+里程碑
2. PMF报告 (pmfReport) — Sean Ellis得分+PMF阶段+留存率(D1/D7/D30)+NPS+高频反馈主题+核心学习
3. 商业画布 (businessCanvas) — 9要素+单元经济学(CAC/LTV/毛利率/回本周期)
4. 增长飞轮 (growthFlywheel) — 增长引擎类型+飞轮环节(步骤+指标+目标)+杠杆点+增长实验(名称+ICE分+描述)
5. 各步骤摘要 (stepSummaries) — 每步的核心洞察

确保内容基于用户实际的共识关键词，不要凭空编造。如果某步骤没有关键词，标注"用户未完成该步骤"。`,
}

const GATE_SCHEMAS: Record<number, z.ZodType> = {
  1: gate1ArtifactSchema,
  2: gate2ArtifactSchema,
  3: gate3ArtifactSchema,
}

const GATE_ARTIFACT_NAMES: Record<number, string[]> = {
  1: ['opportunity_map', 'concept_card', 'value_canvas', 'step_summaries'],
  2: ['prd', 'journey_map', 'site_map', 'experiment_plan', 'step_summaries'],
  3: ['iteration_prd', 'pmf_report', 'business_canvas', 'growth_flywheel', 'step_summaries'],
}

const GATE_ARTIFACT_KEYS: Record<number, string[]> = {
  1: ['opportunityMap', 'conceptCard', 'valueCanvas', 'stepSummaries'],
  2: ['prd', 'journeyMap', 'siteMap', 'experimentPlan', 'stepSummaries'],
  3: ['iterationPrd', 'pmfReport', 'businessCanvas', 'growthFlywheel', 'stepSummaries'],
}

export async function POST(req: Request) {
  const { projectId, gateNumber, model = 'minimax' } = await req.json() as {
    projectId: string
    gateNumber: number
    model?: 'claude' | 'minimax'
  }

  let projectName = ''
  let projectDescription = ''
  let stepResultsData: Array<{ step_number: number; consensus_keywords: unknown; status: string }> = []

  if (isDemo()) {
    // Read cookie for user-created project name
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
      } catch { /* ignore */ }
    }
    const project = getDemoProject(projectId, nameOverride, descOverride)
    projectName = project.name
    projectDescription = project.description ?? ''

    const gateDef = GATES.find(g => g.number === gateNumber)!
    const prevGate = GATES.find(g => g.number === gateNumber - 1)
    const startStep = prevGate ? prevGate.afterStep + 1 : 1
    const endStep = gateDef.afterStep
    const allResults = getDemoStepResults(projectId)
    stepResultsData = allResults.filter(r => r.step_number >= startStep && r.step_number <= endStep)
  } else {
    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return new Response('Unauthorized', { status: 401 })

    const { data: project } = await supabase
      .from('projects')
      .select('id, name, description')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single()

    if (!project) return new Response('Not found', { status: 404 })
    projectName = project.name
    projectDescription = project.description ?? ''

    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single()

    const cost = CREDIT_COSTS[model]
    if ((profile?.credits ?? 0) < cost) {
      return new Response('Insufficient credits', { status: 402 })
    }

    const gateDef = GATES.find(g => g.number === gateNumber)!
    const prevGate = GATES.find(g => g.number === gateNumber - 1)
    const startStep = prevGate ? prevGate.afterStep + 1 : 1
    const endStep = gateDef.afterStep

    const { data: stepResults } = await supabase
      .from('step_results')
      .select('step_number, consensus_keywords, status')
      .eq('project_id', projectId)
      .gte('step_number', startStep)
      .lte('step_number', endStep)
      .order('step_number', { ascending: true })

    stepResultsData = stepResults ?? []

    // Deduct credits
    await supabase
      .from('profiles')
      .update({ credits: (profile?.credits ?? 0) - cost })
      .eq('id', user.id)
  }

  // Build context from all step keywords
  const gateDef = GATES.find(g => g.number === gateNumber)!
  const prevGate = GATES.find(g => g.number === gateNumber - 1)
  const startStep = prevGate ? prevGate.afterStep + 1 : 1
  const endStep = gateDef.afterStep

  const stepContext = (stepResultsData).map((sr: { step_number: number; consensus_keywords: unknown }) => {
    const stepDef = STEPS.find(s => s.number === sr.step_number)!
    const keywords = (sr.consensus_keywords as Array<{ text: string; confirmed: boolean }>) ?? []
    const confirmed = keywords.filter(k => k.confirmed).map(k => k.text)
    const all = keywords.map(k => k.text)
    return `第${String(sr.step_number).padStart(2, '0')}步 ${stepDef.nameZh} (${stepDef.framework ?? '自由引导'}):\n  已确认: ${confirmed.join(', ') || '无'}\n  全部: ${all.join(', ') || '无'}`
  }).join('\n\n')

  const prompt = `你是产品创新专家。基于以下项目的 Gate ${gateNumber} 阶段（第${startStep}-${endStep}步）的共识关键词，生成结构化的 Gate 审查产出物。

项目：${projectName}
${projectDescription ? `描述：${projectDescription}` : ''}

各步骤共识关键词：
${stepContext}

${GATE_PROMPTS[gateNumber]}`

  const schema = GATE_SCHEMAS[gateNumber]
  const aiModel = model === 'claude'
    ? claude('claude-sonnet-4-20250514')
    : minimax('MiniMax-Text-01')

  let object: Record<string, unknown>
  try {
    const result = await generateObject({
      model: aiModel,
      schema,
      prompt,
      maxOutputTokens: 8000,
    })
    object = result.object as Record<string, unknown>
  } catch (err) {
    console.error(`Gate ${gateNumber} generateObject error:`, err)
    return Response.json(
      { error: `Gate generation failed: ${err instanceof Error ? err.message : 'Unknown error'}` },
      { status: 500 },
    )
  }

  // Save artifacts to gate_decisions (only in real mode)
  if (!isDemo()) {
    const supabase = await createServerSupabase()
    const artifactNames = GATE_ARTIFACT_NAMES[gateNumber]
    const artifactKeys = GATE_ARTIFACT_KEYS[gateNumber]
    const obj = object as Record<string, unknown>

    const artifacts = artifactNames.map((name, i) => {
      const key = artifactKeys[i]
      const data = key === 'stepSummaries' ? { items: obj[key] } : obj[key]
      return { type: 'json', name, data, version: 1 }
    })

    await supabase
      .from('gate_decisions')
      .update({ artifacts })
      .eq('project_id', projectId)
      .eq('gate_number', gateNumber)
  }

  return Response.json(object)
}
