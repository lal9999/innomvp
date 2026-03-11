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
  subQuestionTitles: string[]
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
  { number: 1, name: 'Trends', nameZh: '趋势', phase: 1, framework: 'PESTLE', objective: 'Scan industry trends and market shifts', objectiveZh: '扫描行业趋势与市场变化', subQuestions: 5, subQuestionTitles: ['行业选择与初步感知', '政策与经济驱动力', '社会与技术变量', '法律与环境约束', '趋势整合与机会识别'] },
  { number: 2, name: 'VOC', nameZh: 'VOC', phase: 1, framework: 'VOC Canvas', objective: 'Capture voice of customer and pain points', objectiveZh: '捕捉用户声音与痛点', subQuestions: 4, subQuestionTitles: ['目标用户画像', 'Says & Thinks', 'Does & Feels', '核心痛点提炼'] },
  { number: 3, name: 'Persona', nameZh: '画像', phase: 1, framework: 'JTBD', objective: 'Build user personas using JTBD framework', objectiveZh: '用JTBD构建用户画像', subQuestions: 5, subQuestionTitles: ['核心用户角色', 'Functional Job', 'Emotional & Social Job', 'Job Context & Triggers', 'JTBD Statement 提炼'] },
  { number: 4, name: 'Needs', nameZh: '需求', phase: 1, framework: 'KANO', objective: 'Prioritize needs using KANO model', objectiveZh: '用KANO模型筛选需求', subQuestions: 4, subQuestionTitles: ['需求清单梳理', 'KANO 分类', '优先级排序', 'MVP 需求边界'] },
  // Phase 2: Define
  { number: 5, name: 'Compete', nameZh: '竞品', phase: 2, framework: 'FACT', objective: 'Analyze competitors and find differentiation', objectiveZh: '分析竞争对手找差异化空间', subQuestions: 5, subQuestionTitles: ['竞品识别', 'Features 对比', 'Audience & Channel', 'Traction 分析', '差异化机会'] },
  { number: 6, name: 'Value', nameZh: '价值', phase: 2, framework: 'VPC', objective: 'Define your value proposition', objectiveZh: '定义价值主张', subQuestions: 4, subQuestionTitles: ['用户侧梳理', '产品侧设计', 'Fit 验证', '一句话价值主张'] },
  { number: 7, name: 'Concept', nameZh: '概念', phase: 2, objective: 'Distill one-line product concept', objectiveZh: '提炼一句话概念', subQuestions: 3, subQuestionTitles: ['概念元素梳理', '概念打磨', '概念验证'] },
  { number: 8, name: 'Map', nameZh: '地图', phase: 2, objective: 'Draw product opportunity landscape', objectiveZh: '绘制产品机会全景图', subQuestions: 4, subQuestionTitles: ['趋势-需求连线', '竞争空白地图', '价值链定位', '机会优先级与 Gate 1 准备'] },
  // Phase 3: Ideate
  { number: 9, name: 'Ideate', nameZh: '创意', phase: 3, framework: 'SCAMPER', objective: 'Generate ideas using SCAMPER', objectiveZh: '用SCAMPER爆发创意', subQuestions: 5, subQuestionTitles: ['概念回顾与创意种子', '替代与组合 (S+C)', '借鉴与放大 (A+M)', '新用途与删减 (P+E)', '逆向思维与创意整合 (R)'] },
  { number: 10, name: 'Filter', nameZh: '筛选', phase: 3, framework: 'RICE', objective: 'Score and filter ideas using RICE', objectiveZh: '用RICE评分筛选', subQuestions: 4, subQuestionTitles: ['创意清单确认', '触达与影响 (R×I)', '信心与成本 (C×E)', 'RICE 排名与决策'] },
  { number: 11, name: 'Match', nameZh: '匹配', phase: 3, objective: 'Match supply-demand relationships', objectiveZh: '匹配供需关系', subQuestions: 3, subQuestionTitles: ['需求侧回顾', '供给侧盘点', '匹配度评估与补缺策略'] },
  { number: 12, name: 'MVP', nameZh: 'MVP', phase: 3, framework: 'LEAP', objective: 'Choose MVP type using LEAP', objectiveZh: '用LEAP选择MVP类型', subQuestions: 4, subQuestionTitles: ['MVP 目标定义', 'LEAP 类型选择', 'MVP 功能边界', '成功标准与时间线'] },
  // Phase 4: Develop
  { number: 13, name: 'Experiment', nameZh: '实验', phase: 4, objective: 'Design experiment plan', objectiveZh: '设计实验方案', subQuestions: 4, subQuestionTitles: ['核心假设拆解', '实验方案设计', '指标体系', '实验优先级与排期'] },
  { number: 14, name: 'Journey', nameZh: '旅程', phase: 4, objective: 'Map user experience journey', objectiveZh: '绘制用户体验旅程', subQuestions: 5, subQuestionTitles: ['旅程阶段定义', '触点与行为', '情绪与痛点', '机会与解决方案', '啊哈时刻'] },
  { number: 15, name: 'Prototype', nameZh: '原型', phase: 4, objective: 'Build interactive prototype', objectiveZh: '构建交互原型', subQuestions: 4, subQuestionTitles: ['信息架构', '核心流程', '视觉风格', '原型规格'] },
  { number: 16, name: 'Launch', nameZh: '发布', phase: 4, objective: 'Prepare initial launch', objectiveZh: '准备首次发布', subQuestions: 3, subQuestionTitles: ['发布渠道与受众', '技术与运营准备', '风险与应急'] },
  // Phase 5: Validate
  { number: 17, name: 'Data', nameZh: '数据', phase: 5, objective: 'Set up data dashboard', objectiveZh: '搭建数据看板', subQuestions: 4, subQuestionTitles: ['AARRR 指标定义', '数据采集方案', '看板布局设计', '基线与目标'] },
  { number: 18, name: 'Hypothesis', nameZh: '假设', phase: 5, objective: 'Validate or disprove hypotheses', objectiveZh: '验证或否决假设', subQuestions: 4, subQuestionTitles: ['数据回顾', '假设验证', '用户反馈聚合', '学习总结'] },
  { number: 19, name: 'Metrics', nameZh: '指标', phase: 5, objective: 'Define success metrics', objectiveZh: '定义成功指标', subQuestions: 3, subQuestionTitles: ['北极星指标', 'OKR 制定', '指标体系层级'] },
  { number: 20, name: 'PMF', nameZh: 'PMF', phase: 5, objective: 'Diagnose product-market fit', objectiveZh: '诊断产品市场匹配', subQuestions: 5, subQuestionTitles: ['Sean Ellis 测试', '留存曲线分析', '有机增长信号', 'PMF 诊断结论', '下一步策略'] },
  // Phase 6: Evolve
  { number: 21, name: 'Pivot', nameZh: '转型', phase: 6, objective: 'Make pivot or persevere decision', objectiveZh: '做转型或坚持决策', subQuestions: 4, subQuestionTitles: ['现状评估', 'Pivot 选项', '转型成本分析', '最终决策'] },
  { number: 22, name: 'Growth', nameZh: '增长', phase: 6, objective: 'Design growth flywheel', objectiveZh: '设计增长飞轮', subQuestions: 4, subQuestionTitles: ['增长引擎识别', '飞轮设计', '增长杠杆', '增长实验计划'] },
  { number: 23, name: 'Roadmap', nameZh: '路线', phase: 6, objective: 'Plan evolution roadmap', objectiveZh: '规划演进路线图', subQuestions: 3, subQuestionTitles: ['Now (0-4周)', 'Next (1-3月)', 'Later (3-6月)'] },
  { number: 24, name: 'Scale', nameZh: '规模', phase: 6, objective: 'Prepare for scale', objectiveZh: '准备规模化扩张', subQuestions: 4, subQuestionTitles: ['商业模式画布', '单元经济学', '规模化障碍', '融资与里程碑'] },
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

export const TIER_FEATURES = {
  free:     { maxProjects: 1, maxStep: 4,  allowedModels: ['minimax'] as const, consultantMode: false, cotVisible: false, expertTrack: false },
  premium:  { maxProjects: 2, maxStep: 24, allowedModels: ['minimax', 'claude'] as const, consultantMode: false, cotVisible: true, expertTrack: false },
  flagship: { maxProjects: 5, maxStep: 24, allowedModels: ['minimax', 'claude'] as const, consultantMode: true, cotVisible: true, expertTrack: true },
  business: { maxProjects: Infinity, maxStep: 24, allowedModels: ['minimax', 'claude'] as const, consultantMode: true, cotVisible: true, expertTrack: true },
} as const

export type TierName = keyof typeof TIER_FEATURES

// Backward-compatible alias
export const TIER_LIMITS = {
  free: { maxProjects: TIER_FEATURES.free.maxProjects, maxStep: TIER_FEATURES.free.maxStep },
  premium: { maxProjects: TIER_FEATURES.premium.maxProjects, maxStep: TIER_FEATURES.premium.maxStep },
  flagship: { maxProjects: TIER_FEATURES.flagship.maxProjects, maxStep: TIER_FEATURES.flagship.maxStep },
  business: { maxProjects: TIER_FEATURES.business.maxProjects, maxStep: TIER_FEATURES.business.maxStep },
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

/** Get the Gate that encompasses this step (Gate 1 for steps 1-8, Gate 2 for 9-16, Gate 3 for 17-24) */
export function getGateForStep(stepNumber: number): GateDef {
  if (stepNumber <= 8) return GATES[0]
  if (stepNumber <= 16) return GATES[1]
  return GATES[2]
}

/** Get the two phases that belong to a Gate */
export function getGatePhases(gate: GateDef): [Phase, Phase] {
  const gateIndex = GATES.indexOf(gate)
  return [PHASES[gateIndex * 2], PHASES[gateIndex * 2 + 1]]
}

/** Get all 8 steps that belong to a Gate */
export function getGateSteps(gate: GateDef): StepDef[] {
  const [p1, p2] = getGatePhases(gate)
  return STEPS.filter(s => p1.steps.includes(s.number) || p2.steps.includes(s.number))
}

// ─── Expert Track (6-step fast path for Flagship tier) ───

export type ExpertStepDef = {
  number: number // 1-6
  name: string
  nameZh: string
  phase: number // maps to PHASES 1-6
  consolidatedSteps: number[] // which standard steps this combines
  frameworks: string[] // combined frameworks
  objective: string
  objectiveZh: string
  subQuestions: number
  subQuestionTitles: string[]
}

export const EXPERT_STEPS: ExpertStepDef[] = [
  { number: 1, name: 'Discover', nameZh: '发现阶段', phase: 1, consolidatedSteps: [1, 2, 3, 4], frameworks: ['PESTLE', 'VOC', 'JTBD', 'KANO'], objective: 'Rapid market and user discovery', objectiveZh: '快速市场与用户发现', subQuestions: 4, subQuestionTitles: ['趋势与机会识别', '用户画像与痛点', '需求优先级', '发现阶段总结'] },
  { number: 2, name: 'Define', nameZh: '定义阶段', phase: 2, consolidatedSteps: [5, 6, 7, 8], frameworks: ['FACT', 'VPC'], objective: 'Define value proposition and positioning', objectiveZh: '定义价值主张与竞争定位', subQuestions: 4, subQuestionTitles: ['竞品差异化', '价值主张提炼', '产品概念', '机会全景图'] },
  { number: 3, name: 'Ideate', nameZh: '创意阶段', phase: 3, consolidatedSteps: [9, 10, 11, 12], frameworks: ['SCAMPER', 'RICE', 'LEAP'], objective: 'Generate, filter ideas and define MVP', objectiveZh: '爆发创意、筛选并定义MVP', subQuestions: 4, subQuestionTitles: ['创意爆发与筛选', '供需匹配', 'MVP定义', '创意阶段总结'] },
  { number: 4, name: 'Develop', nameZh: '开发阶段', phase: 4, consolidatedSteps: [13, 14, 15, 16], frameworks: [], objective: 'Experiment, prototype and prepare launch', objectiveZh: '实验、原型与发布准备', subQuestions: 4, subQuestionTitles: ['实验设计', '用户旅程', '原型规划', '发布准备'] },
  { number: 5, name: 'Validate', nameZh: '验证阶段', phase: 5, consolidatedSteps: [17, 18, 19, 20], frameworks: ['AARRR'], objective: 'Data-driven validation and PMF diagnosis', objectiveZh: '数据驱动验证与PMF诊断', subQuestions: 4, subQuestionTitles: ['数据看板', '假设验证', '北极星指标', 'PMF诊断'] },
  { number: 6, name: 'Evolve', nameZh: '进化阶段', phase: 6, consolidatedSteps: [21, 22, 23, 24], frameworks: [], objective: 'Growth strategy and scale preparation', objectiveZh: '增长策略与规模化准备', subQuestions: 4, subQuestionTitles: ['转型决策', '增长飞轮', '演进路线', '规模化准备'] },
]

export const EXPERT_GATES: GateDef[] = [
  { number: 1, name: 'Direction Decision', nameZh: '方向决策', afterStep: 2, artifacts: ['opportunity_map_pdf'] },
  { number: 2, name: 'MVP Ready', nameZh: 'MVP就绪', afterStep: 4, artifacts: ['mvp_demo_html'] },
  { number: 3, name: 'Business Loop', nameZh: '商业闭环', afterStep: 6, artifacts: ['business_canvas'] },
]

export function getExpertStepDef(stepNumber: number): ExpertStepDef {
  return EXPERT_STEPS.find(s => s.number === stepNumber)!
}

export function getExpertGateAfterStep(stepNumber: number): GateDef | undefined {
  return EXPERT_GATES.find(g => g.afterStep === stepNumber)
}

export function getExpertGateForStep(stepNumber: number): GateDef {
  if (stepNumber <= 2) return EXPERT_GATES[0]
  if (stepNumber <= 4) return EXPERT_GATES[1]
  return EXPERT_GATES[2]
}
