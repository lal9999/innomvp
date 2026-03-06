export type Phase = {
  number: number
  name: string
  nameZh: string
  color: string
  steps: number[] // step numbers in this phase
}

export type StepDef = {
  number: number
  name: string
  nameZh: string
  phase: number
  framework?: string
  objective: string
  objectiveZh: string
  subQuestions: number // number of sub-questions to complete
}

export type GateDef = {
  number: number
  name: string
  nameZh: string
  afterStep: number
  artifacts: string[]
}

export const PHASES: Phase[] = [
  { number: 1, name: 'Discover', nameZh: '发现', color: '#4ADE80', steps: [1, 2, 3, 4] },
  { number: 2, name: 'Define', nameZh: '定义', color: '#4ADE80', steps: [5, 6, 7, 8] },
  { number: 3, name: 'Ideate', nameZh: '创意', color: '#34D399', steps: [9, 10, 11, 12] },
  { number: 4, name: 'Develop', nameZh: '开发', color: '#34D399', steps: [13, 14, 15, 16] },
  { number: 5, name: 'Validate', nameZh: '验证', color: '#FBBF24', steps: [17, 18, 19, 20] },
  { number: 6, name: 'Evolve', nameZh: '进化', color: '#FBBF24', steps: [21, 22, 23, 24] },
]

export const STEPS: StepDef[] = [
  // Phase 1: Discover
  { number: 1, name: 'Trends', nameZh: '趋势', phase: 1, framework: 'PESTLE', objective: 'Scan industry trends and market shifts', objectiveZh: '扫描行业趋势与市场变化', subQuestions: 5 },
  { number: 2, name: 'VOC', nameZh: 'VOC', phase: 1, framework: 'VOC Canvas', objective: 'Capture voice of customer and pain points', objectiveZh: '捕捉用户声音与痛点', subQuestions: 4 },
  { number: 3, name: 'Persona', nameZh: '画像', phase: 1, framework: 'JTBD', objective: 'Build user personas using JTBD framework', objectiveZh: '用JTBD构建用户画像', subQuestions: 5 },
  { number: 4, name: 'Needs', nameZh: '需求', phase: 1, framework: 'KANO', objective: 'Prioritize needs using KANO model', objectiveZh: '用KANO模型筛选需求', subQuestions: 4 },
  // Phase 2: Define
  { number: 5, name: 'Compete', nameZh: '竞品', phase: 2, framework: 'FACT', objective: 'Analyze competitors and find differentiation', objectiveZh: '分析竞争对手找差异化空间', subQuestions: 5 },
  { number: 6, name: 'Value', nameZh: '价值', phase: 2, framework: 'VPC', objective: 'Define your value proposition', objectiveZh: '定义价值主张', subQuestions: 4 },
  { number: 7, name: 'Concept', nameZh: '概念', phase: 2, objective: 'Distill one-line product concept', objectiveZh: '提炼一句话概念', subQuestions: 3 },
  { number: 8, name: 'Map', nameZh: '地图', phase: 2, objective: 'Draw product opportunity landscape', objectiveZh: '绘制产品机会全景图', subQuestions: 4 },
  // Phase 3: Ideate
  { number: 9, name: 'Ideate', nameZh: '创意', phase: 3, framework: 'SCAMPER', objective: 'Generate ideas using SCAMPER', objectiveZh: '用SCAMPER爆发创意', subQuestions: 5 },
  { number: 10, name: 'Filter', nameZh: '筛选', phase: 3, framework: 'RICE', objective: 'Score and filter ideas using RICE', objectiveZh: '用RICE评分筛选', subQuestions: 4 },
  { number: 11, name: 'Match', nameZh: '匹配', phase: 3, objective: 'Match supply-demand relationships', objectiveZh: '匹配供需关系', subQuestions: 3 },
  { number: 12, name: 'MVP', nameZh: 'MVP', phase: 3, framework: 'LEAP', objective: 'Choose MVP type using LEAP', objectiveZh: '用LEAP选择MVP类型', subQuestions: 4 },
  // Phase 4: Develop
  { number: 13, name: 'Experiment', nameZh: '实验', phase: 4, objective: 'Design experiment plan', objectiveZh: '设计实验方案', subQuestions: 4 },
  { number: 14, name: 'Journey', nameZh: '旅程', phase: 4, objective: 'Map user experience journey', objectiveZh: '绘制用户体验旅程', subQuestions: 5 },
  { number: 15, name: 'Prototype', nameZh: '原型', phase: 4, objective: 'Build interactive prototype', objectiveZh: '构建交互原型', subQuestions: 4 },
  { number: 16, name: 'Launch', nameZh: '发布', phase: 4, objective: 'Prepare initial launch', objectiveZh: '准备首次发布', subQuestions: 3 },
  // Phase 5: Validate
  { number: 17, name: 'Data', nameZh: '数据', phase: 5, objective: 'Set up data dashboard', objectiveZh: '搭建数据看板', subQuestions: 4 },
  { number: 18, name: 'Hypothesis', nameZh: '假设', phase: 5, objective: 'Validate or disprove hypotheses', objectiveZh: '验证或否决假设', subQuestions: 4 },
  { number: 19, name: 'Metrics', nameZh: '指标', phase: 5, objective: 'Define success metrics', objectiveZh: '定义成功指标', subQuestions: 3 },
  { number: 20, name: 'PMF', nameZh: 'PMF', phase: 5, objective: 'Diagnose product-market fit', objectiveZh: '诊断产品市场匹配', subQuestions: 5 },
  // Phase 6: Evolve
  { number: 21, name: 'Pivot', nameZh: '转型', phase: 6, objective: 'Make pivot or persevere decision', objectiveZh: '做转型或坚持决策', subQuestions: 4 },
  { number: 22, name: 'Growth', nameZh: '增长', phase: 6, objective: 'Design growth flywheel', objectiveZh: '设计增长飞轮', subQuestions: 4 },
  { number: 23, name: 'Roadmap', nameZh: '路线', phase: 6, objective: 'Plan evolution roadmap', objectiveZh: '规划演进路线图', subQuestions: 3 },
  { number: 24, name: 'Scale', nameZh: '规模', phase: 6, objective: 'Prepare for scale', objectiveZh: '准备规模化扩张', subQuestions: 4 },
]

export const GATES: GateDef[] = [
  { number: 1, name: 'Choose Your Product Direction', nameZh: '选择你的产品方向', afterStep: 8, artifacts: ['opportunity_map_pdf', 'output_cards', 'concept_design', 'value_canvas'] },
  { number: 2, name: 'Generate Your MVP', nameZh: '生成你的MVP', afterStep: 16, artifacts: ['mvp_demo_html', 'prd_pdf', 'journey_map', 'source_code_zip'] },
  { number: 3, name: 'Complete Business Loop', nameZh: '形成完整的商业闭环', afterStep: 24, artifacts: ['iteration_prd', 'pmf_report', 'business_canvas', 'growth_flywheel'] },
]

export const CREDIT_COSTS = {
  minimax: 1,
  claude: 5,
} as const

export const TIER_LIMITS = {
  free: { maxProjects: 1, maxStep: 8 },
  premium: { maxProjects: 2, maxStep: 24 },
  flagship: { maxProjects: 5, maxStep: 24 },
  business: { maxProjects: Infinity, maxStep: 24 },
} as const

export function getPhaseForStep(stepNumber: number): Phase {
  return PHASES.find(p => p.steps.includes(stepNumber))!
}

export function getGateAfterStep(stepNumber: number): GateDef | undefined {
  return GATES.find(g => g.afterStep === stepNumber)
}

export function getStepDef(stepNumber: number): StepDef {
  return STEPS.find(s => s.number === stepNumber)!
}
