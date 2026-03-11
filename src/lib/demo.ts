/**
 * Demo mode — enables full UI browsing without a real Supabase backend.
 * Activated when NEXT_PUBLIC_SUPABASE_URL contains "placeholder".
 */

export function isDemo(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  return !url || url.includes('placeholder')
}

// ─── Mock IDs ──────────────────────────────
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001'
const DEMO_PROJECT_ID = '00000000-0000-0000-0000-000000000010'

// ─── Mock User ─────────────────────────────
export const DEMO_USER = {
  id: DEMO_USER_ID,
  email: 'demo@innovel.ai',
  user_metadata: { name: 'Demo 用户' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-01-01T00:00:00Z',
} as unknown as import('@supabase/supabase-js').User

export const DEMO_PROFILE = {
  id: DEMO_USER_ID,
  email: 'demo@innovel.ai',
  name: 'Demo 用户',
  avatar_url: null,
  tier: 'free' as const,
  credits: 100,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-03-01T00:00:00Z',
}

// ─── Mock Projects ─────────────────────────
export const DEMO_PROJECTS = [
  {
    id: DEMO_PROJECT_ID,
    user_id: DEMO_USER_ID,
    name: 'AI 智能食谱推荐',
    description: '基于用户饮食偏好和冰箱食材，AI 自动推荐个性化食谱',
    mode: 'standard' as const,
    current_step: 4,
    status: 'active',
    created_at: '2026-02-10T00:00:00Z',
    updated_at: '2026-03-04T00:00:00Z',
  },
]

// ─── Step keywords for all 24 steps ────────
const STEP_KEYWORDS: Record<number, Array<{ text: string; confirmed: boolean; source: 'ai' | 'user' }>> = {
  1: [
    { text: '健康饮食趋势', confirmed: true, source: 'ai' },
    { text: 'AI+食品', confirmed: true, source: 'user' },
    { text: '个性化营养', confirmed: true, source: 'ai' },
    { text: '预制菜增长', confirmed: false, source: 'ai' },
    { text: '食品安全关注', confirmed: true, source: 'user' },
  ],
  2: [
    { text: '做饭耗时', confirmed: true, source: 'user' },
    { text: '不知道吃什么', confirmed: true, source: 'user' },
    { text: '食材浪费', confirmed: true, source: 'ai' },
    { text: '营养不均衡', confirmed: true, source: 'ai' },
  ],
  3: [
    { text: '职场白领小明', confirmed: true, source: 'user' },
    { text: '时间紧迫', confirmed: true, source: 'ai' },
    { text: '追求健康生活', confirmed: true, source: 'user' },
    { text: '社交分享欲', confirmed: false, source: 'ai' },
  ],
  4: [
    { text: '智能推荐(必备)', confirmed: true, source: 'user' },
    { text: '食材识别(兴奋)', confirmed: true, source: 'ai' },
    { text: '营养报告(期望)', confirmed: true, source: 'ai' },
    { text: '社区分享(无差异)', confirmed: false, source: 'ai' },
  ],
}

// ─── Mock Step Results ─────────────────────
function makeStepResult(projectId: string, stepNumber: number, status: 'done' | 'active' | 'locked') {
  return {
    id: `sr-${projectId}-${stepNumber}`,
    project_id: projectId,
    step_number: stepNumber,
    status,
    consensus_keywords: STEP_KEYWORDS[stepNumber] ?? [],
    output_artifact: null,
    completed_at: status === 'done' ? `2026-03-0${Math.min(stepNumber, 9)}T12:00:00Z` : null,
    created_at: '2026-02-10T00:00:00Z',
  }
}

export function getDemoStepResults(projectId: string) {
  if (projectId === DEMO_PROJECT_ID) {
    // Free tier: steps 1-3 done, step 4 active
    return [
      makeStepResult(projectId, 1, 'done'),
      makeStepResult(projectId, 2, 'done'),
      makeStepResult(projectId, 3, 'done'),
      makeStepResult(projectId, 4, 'active'),
    ]
  }
  // User-created demo project: start from step 1
  return [makeStepResult(projectId, 1, 'active')]
}

// ─── Mock Gate Decisions ───────────────────
export function getDemoGateDecisions(projectId: string) {
  // Free tier: all gates locked (Gate 1 requires step 8, beyond free limit of 4)
  return [
    { id: `gd-${projectId}-1`, project_id: projectId, gate_number: 1, status: 'locked', decision_summary: null, artifacts: [], created_at: '2026-03-01T00:00:00Z' },
    { id: `gd-${projectId}-2`, project_id: projectId, gate_number: 2, status: 'locked', decision_summary: null, artifacts: [], created_at: '2026-03-01T00:00:00Z' },
    { id: `gd-${projectId}-3`, project_id: projectId, gate_number: 3, status: 'locked', decision_summary: null, artifacts: [], created_at: '2026-03-01T00:00:00Z' },
  ]
}

// ─── Mock Conversation ─────────────────────
export const DEMO_CONVERSATION = {
  id: 'conv-demo-1',
  step_result_id: 'sr-demo-1',
  messages: [
    {
      role: 'assistant',
      content: '让我们开始趋势分析！使用 PESTLE 框架扫描行业趋势。首先，你的产品领域是什么？\n\n```json\n{"sub_question_index": 1, "sub_question_completed": false, "consensus_keywords": [], "step_completed": false, "next_prompt": "请描述你的产品领域"}\n```',
      timestamp: '2026-02-10T10:00:00Z',
    },
    {
      role: 'user',
      content: '我想做一个AI食谱推荐应用，现在健康饮食越来越受关注，很多人不知道每天吃什么',
      timestamp: '2026-02-10T10:01:00Z',
    },
    {
      role: 'assistant',
      content: '很好的观察！让我们用 PESTLE 框架深入分析。在 **技术(Technology)** 层面，AI在食品领域有哪些新应用可能？\n\n```json\n{"sub_question_index": 1, "sub_question_completed": false, "consensus_keywords": [{"text": "健康饮食趋势", "confirmed": false, "source": "ai"}, {"text": "AI+食品", "confirmed": false, "source": "ai"}], "step_completed": false, "next_prompt": "AI技术在食品领域有哪些应用可能？"}\n```',
      timestamp: '2026-02-10T10:02:00Z',
    },
  ],
  model: 'minimax',
  updated_at: '2026-02-10T10:02:00Z',
}

// ─── Helper: get project (basic, no relations) ────
export function getDemoProject(projectId: string, nameOverride?: string, descOverride?: string) {
  return DEMO_PROJECTS.find(p => p.id === projectId) ?? {
    id: projectId,
    user_id: DEMO_USER_ID,
    name: nameOverride || '新建项目',
    description: descOverride || null,
    mode: 'standard' as const,
    current_step: 1,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

// ─── Helper: get project with relations ────
export function getDemoProjectWithRelations(projectId: string, nameOverride?: string, descOverride?: string) {
  const project = getDemoProject(projectId, nameOverride, descOverride)
  return {
    ...project,
    step_results: getDemoStepResults(projectId),
    gate_decisions: getDemoGateDecisions(projectId),
  }
}
