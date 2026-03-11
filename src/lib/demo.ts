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
const DEMO_PROJECT2_ID = '00000000-0000-0000-0000-000000000020'

// ─── Mock User ─────────────────────────────
export const DEMO_USER = {
  id: DEMO_USER_ID,
  email: 'zhaolin@innovel.ai',
  user_metadata: { name: '李兆霖' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-01-01T00:00:00Z',
} as unknown as import('@supabase/supabase-js').User

export const DEMO_PROFILE = {
  id: DEMO_USER_ID,
  email: 'zhaolin@innovel.ai',
  name: '李兆霖',
  avatar_url: null,
  tier: 'flagship' as const,
  credits: 5000,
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
    current_step: 25,
    status: 'active',
    created_at: '2026-02-10T00:00:00Z',
    updated_at: '2026-03-04T00:00:00Z',
  },
  {
    id: DEMO_PROJECT2_ID,
    user_id: DEMO_USER_ID,
    name: '宠物健康监测手环',
    description: '通过可穿戴设备实时监测宠物健康指标',
    mode: 'standard' as const,
    current_step: 3,
    status: 'active',
    created_at: '2026-03-01T00:00:00Z',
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
  5: [
    { text: '下厨房(直接)', confirmed: true, source: 'user' },
    { text: '日日煮(间接)', confirmed: true, source: 'ai' },
    { text: '食材识别空白', confirmed: true, source: 'user' },
    { text: '个性化差异', confirmed: true, source: 'ai' },
  ],
  6: [
    { text: '冰箱到餐桌', confirmed: true, source: 'user' },
    { text: '减少浪费', confirmed: true, source: 'ai' },
    { text: '15分钟出餐', confirmed: true, source: 'user' },
    { text: '营养可视化', confirmed: true, source: 'ai' },
  ],
  7: [
    { text: '拍冰箱，出食谱', confirmed: true, source: 'user' },
    { text: '食材AI管家', confirmed: true, source: 'ai' },
    { text: 'X for Y: 小红书+AI厨师', confirmed: false, source: 'ai' },
  ],
  8: [
    { text: '高需求+AI成熟', confirmed: true, source: 'user' },
    { text: '食材识别蓝海', confirmed: true, source: 'ai' },
    { text: '健康赛道首选', confirmed: true, source: 'user' },
  ],
  9: [
    { text: 'AI营养师对话', confirmed: true, source: 'user' },
    { text: '食材过期预警', confirmed: true, source: 'ai' },
    { text: '语音做菜指导', confirmed: true, source: 'user' },
    { text: '家庭共享食谱库', confirmed: false, source: 'ai' },
    { text: '跨界: 健身APP联动', confirmed: true, source: 'ai' },
  ],
  10: [
    { text: 'AI拍照推荐(RICE=720)', confirmed: true, source: 'user' },
    { text: '营养追踪(RICE=480)', confirmed: true, source: 'ai' },
    { text: '过期预警(RICE=360)', confirmed: true, source: 'ai' },
    { text: '语音指导(RICE=240)', confirmed: false, source: 'user' },
  ],
  11: [
    { text: '食材识别→完美匹配', confirmed: true, source: 'user' },
    { text: '营养追踪→部分匹配', confirmed: true, source: 'ai' },
    { text: '社交功能→MVP排除', confirmed: true, source: 'user' },
  ],
  12: [
    { text: 'MVP类型: P(原型)', confirmed: true, source: 'user' },
    { text: '假设: 拍照→食谱转化>30%', confirmed: true, source: 'ai' },
    { text: 'Must: 拍照+推荐+收藏', confirmed: true, source: 'user' },
    { text: '成功指标: D7留存>25%', confirmed: true, source: 'ai' },
  ],
  13: [
    { text: '假设1: 拍照识别准确率>85%', confirmed: true, source: 'user' },
    { text: '假设2: 推荐食谱满意度>70%', confirmed: true, source: 'ai' },
    { text: '实验: A/B测试推荐算法', confirmed: true, source: 'user' },
    { text: '指标: 食谱点击率+完成率', confirmed: true, source: 'ai' },
  ],
  14: [
    { text: '认知: 朋友推荐+小红书', confirmed: true, source: 'user' },
    { text: '啊哈时刻: 首次拍照出食谱', confirmed: true, source: 'ai' },
    { text: '流失点: 注册流程太长', confirmed: true, source: 'user' },
    { text: '情绪峰值: 做出好吃的菜', confirmed: true, source: 'ai' },
  ],
  15: [
    { text: '核心页面: 首页+拍照+食谱+我的', confirmed: true, source: 'user' },
    { text: '核心流程: 3步(拍照→选菜→做菜)', confirmed: true, source: 'ai' },
    { text: '设计风格: 清新自然+食欲感', confirmed: true, source: 'user' },
    { text: '原型类型: 高保真可交互', confirmed: true, source: 'ai' },
  ],
  16: [
    { text: '首发渠道: 小红书+朋友圈', confirmed: true, source: 'user' },
    { text: '目标: 首周500用户', confirmed: true, source: 'ai' },
    { text: '卖点: 拍冰箱3秒出食谱', confirmed: true, source: 'user' },
    { text: '风险: 识别不准→影响体验', confirmed: true, source: 'ai' },
  ],
  17: [
    { text: '获取: 日新增50, CPC ¥2.5', confirmed: true, source: 'ai' },
    { text: '激活: 首次拍照率65%', confirmed: true, source: 'user' },
    { text: '留存: D1=45%, D7=28%, D30=15%', confirmed: true, source: 'ai' },
    { text: '工具: Mixpanel+自建', confirmed: true, source: 'user' },
  ],
  18: [
    { text: '识别准确率92%(超预期)', confirmed: true, source: 'user' },
    { text: '推荐满意度68%(略低)', confirmed: true, source: 'ai' },
    { text: '意外发现: 用户爱拍超市货架', confirmed: true, source: 'user' },
    { text: '核心学习: 推荐需个性化权重', confirmed: true, source: 'ai' },
  ],
  19: [
    { text: '北极星: 周活跃拍照次数', confirmed: true, source: 'user' },
    { text: 'O: 成为用户每日饮食决策入口', confirmed: true, source: 'ai' },
    { text: 'KR1: 周活跃用户破2000', confirmed: true, source: 'user' },
    { text: 'KR2: D7留存>35%', confirmed: true, source: 'ai' },
  ],
  20: [
    { text: 'Sean Ellis: 38%(接近)', confirmed: true, source: 'user' },
    { text: 'PMF阶段: 接近PMF', confirmed: true, source: 'ai' },
    { text: 'NPS: 42', confirmed: true, source: 'user' },
    { text: '关键改进: 推荐精准度+社交分享', confirmed: true, source: 'ai' },
  ],
  21: [
    { text: '决策: Persevere(坚持)', confirmed: true, source: 'user' },
    { text: '优势: 食材识别独特能力', confirmed: true, source: 'ai' },
    { text: '短板: 推荐算法需迭代', confirmed: true, source: 'user' },
    { text: '优化方向: 个性化+社交', confirmed: true, source: 'ai' },
  ],
  22: [
    { text: '增长引擎: 内容+病毒', confirmed: true, source: 'user' },
    { text: '飞轮: 拍照→食谱→分享→新用户', confirmed: true, source: 'ai' },
    { text: '杠杆点: 分享环节(当前转化率5%)', confirmed: true, source: 'user' },
    { text: '实验: 分享得VIP(ICE=648)', confirmed: true, source: 'ai' },
  ],
  23: [
    { text: 'Now: 推荐算法V2+分享功能', confirmed: true, source: 'user' },
    { text: 'Next: 营养追踪+家庭账户', confirmed: true, source: 'ai' },
    { text: 'Later: 智能购物清单+商超合作', confirmed: true, source: 'user' },
    { text: '里程碑: Q2达5000DAU', confirmed: true, source: 'ai' },
  ],
  24: [
    { text: '模式: Freemium+高级订阅', confirmed: true, source: 'user' },
    { text: 'CAC: ¥8, LTV: ¥120', confirmed: true, source: 'ai' },
    { text: 'LTV/CAC=15(健康)', confirmed: true, source: 'user' },
    { text: '规模化瓶颈: 食材数据库', confirmed: true, source: 'ai' },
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
    const results = []
    for (let i = 1; i <= 24; i++) results.push(makeStepResult(projectId, i, 'done'))
    return results
  }
  if (projectId === DEMO_PROJECT2_ID) {
    return [
      makeStepResult(projectId, 1, 'done'),
      makeStepResult(projectId, 2, 'done'),
      makeStepResult(projectId, 3, 'active'),
    ]
  }
  // User-created demo project: start from step 1
  return [makeStepResult(projectId, 1, 'active')]
}

// ─── Mock Gate Decisions ───────────────────
export function getDemoGateDecisions(projectId: string) {
  if (projectId === DEMO_PROJECT_ID) {
    return [
      {
        id: `gd-${projectId}-1`,
        project_id: projectId,
        gate_number: 1,
        status: 'passed',
        decision_summary: '[GO] AI 智能食谱推荐方向明确，市场空间大，用户痛点强烈。继续推进到创意阶段。',
        artifacts: [
          { type: 'json', name: 'opportunity_map', version: 1, data: { title: 'AI 食谱推荐机会全景图', axes: { x: '技术可行性', y: '市场需求' }, opportunities: [{ name: '食材识别', x: 75, y: 85, size: 'large', description: '拍照识别冰箱食材，自动匹配食谱' }, { name: '营养追踪', x: 60, y: 70, size: 'medium', description: '基于饮食记录的营养分析' }, { name: '减废助手', x: 80, y: 55, size: 'medium', description: '临期食材优先推荐，减少浪费' }, { name: '社交食谱', x: 50, y: 40, size: 'small', description: '分享和发现朋友的食谱' }] } },
          { type: 'json', name: 'concept_card', version: 1, data: { oneLiner: '拍冰箱，出食谱 — 你的 AI 食材管家', targetUser: '25-35岁城市白领，追求健康但没时间做饭', corePain: '不知道吃什么 + 食材浪费 + 营养不均衡', solution: 'AI 拍照识别食材，15分钟健康食谱推荐', differentiation: '从食材出发而非从菜谱出发，减少浪费', analogy: '美团买菜 + ChatGPT = 你的私人营养师' } },
          { type: 'json', name: 'value_canvas', version: 1, data: { customerJobs: ['决定今天吃什么', '高效利用现有食材', '保持营养均衡'], pains: ['每天纠结吃什么', '食材经常过期浪费', '不了解营养搭配'], gains: ['省时省力', '健康饮食', '减少食物浪费'], products: ['AI食材识别', '智能食谱推荐', '营养追踪报告'], painRelievers: ['拍照即推荐', '临期食材优先', '自动营养计算'], gainCreators: ['15分钟出餐', '个性化营养建议', '月度健康报告'] } },
          { type: 'json', name: 'step_summaries', version: 1, data: { items: [{ stepNumber: 1, title: '趋势分析', keyInsight: '健康饮食+AI技术双重趋势推动', topKeywords: ['健康饮食趋势', 'AI+食品', '个性化营养'] }, { stepNumber: 2, title: 'VOC洞察', keyInsight: '用户核心痛点：不知道吃什么+食材浪费', topKeywords: ['不知道吃什么', '食材浪费', '营养不均衡'] }, { stepNumber: 3, title: '用户画像', keyInsight: '目标用户：时间紧迫的职场白领', topKeywords: ['职场白领', '时间紧迫', '追求健康'] }, { stepNumber: 4, title: '需求排序', keyInsight: '智能推荐是必备功能，食材识别是兴奋点', topKeywords: ['智能推荐', '食材识别', '营养报告'] }, { stepNumber: 5, title: '竞品分析', keyInsight: '下厨房等缺乏AI食材识别能力', topKeywords: ['下厨房', '食材识别空白', '个性化差异'] }, { stepNumber: 6, title: '价值主张', keyInsight: '从冰箱到餐桌，15分钟出餐', topKeywords: ['冰箱到餐桌', '15分钟出餐', '减少浪费'] }, { stepNumber: 7, title: '概念提炼', keyInsight: '一句话：拍冰箱，出食谱', topKeywords: ['拍冰箱出食谱', '食材AI管家'] }, { stepNumber: 8, title: '机会地图', keyInsight: '食材识别蓝海+高需求', topKeywords: ['食材识别蓝海', '健康赛道'] }] } },
        ],
        created_at: '2026-02-10T00:00:00Z',
      },
      {
        id: `gd-${projectId}-2`,
        project_id: projectId,
        gate_number: 2,
        status: 'passed',
        decision_summary: '[GO] MVP 原型验证成功，拍照→食谱核心流程顺畅，实验计划完备。进入验证阶段。',
        artifacts: [
          { type: 'json', name: 'prd', version: 1, data: { productName: 'AI 食谱管家', oneLiner: '拍冰箱，3秒出食谱 — 你的 AI 食材管家', targetUser: '25-35岁城市白领，追求健康但没时间做饭', problemStatement: '每天纠结吃什么，冰箱食材经常浪费，缺乏营养搭配知识', proposedSolution: 'AI 拍照识别冰箱食材，基于现有食材智能推荐15分钟健康食谱', mvpScope: { mustHave: ['拍照识别食材', '智能食谱推荐', '食谱收藏', '基础营养信息'], shouldHave: ['食材过期提醒', '个性化口味偏好', '做菜步骤指导'], wontHave: ['社交分享', '商超购物对接', '家庭多账户'] }, successMetrics: [{ metric: '日活跃用户', target: '500 DAU', timeframe: '30天' }, { metric: 'D7 留存率', target: '>25%', timeframe: '14天' }, { metric: '拍照→食谱转化率', target: '>30%', timeframe: '7天' }], risks: [{ risk: '食材识别准确率不够', mitigation: '预训练常见100种食材+手动纠错' }, { risk: '推荐食谱不符合口味', mitigation: '增加口味偏好设置+持续优化' }] } },
          { type: 'json', name: 'journey_map', version: 1, data: { persona: '小明，28岁产品经理，独居', stages: [{ name: '认知', touchpoints: ['小红书', '朋友分享'], actions: ['看到帖子', '点击了解'], emotions: 'happy', painPoints: ['信息太多'], opportunities: ['直观分享'] }, { name: '考虑', touchpoints: ['应用商店'], actions: ['看评分', '下载'], emotions: 'neutral', painPoints: ['不确定好用'], opportunities: ['免费试用'] }, { name: '首次使用', touchpoints: ['APP首页', '拍照'], actions: ['注册', '拍冰箱'], emotions: 'delighted', painPoints: ['注册偏长'], opportunities: ['简化注册'] }, { name: '持续使用', touchpoints: ['推送', '收藏'], actions: ['每日拍照', '做菜'], emotions: 'happy', painPoints: ['推荐重复'], opportunities: ['多样性'] }, { name: '推荐', touchpoints: ['分享'], actions: ['截图分享'], emotions: 'delighted', painPoints: ['分享不便'], opportunities: ['一键分享'] }], momentOfTruth: '首次拍照冰箱，3秒看到匹配食谱' } },
          { type: 'json', name: 'site_map', version: 1, data: { pages: [{ name: '首页', path: '/', description: '推荐食谱+拍照入口', children: ['推荐列表', '搜索'] }, { name: '拍照识别', path: '/scan', description: 'AI识别食材', children: ['食材确认'] }, { name: '食谱详情', path: '/recipe/:id', description: '步骤+营养', children: ['做菜模式'] }, { name: '我的', path: '/profile', description: '收藏+设置', children: ['收藏夹', '口味设置'] }], coreFlow: ['首页', '拍照识别', '食谱推荐', '食谱详情', '开始做菜'] } },
          { type: 'json', name: 'experiment_plan', version: 1, data: { hypotheses: [{ hypothesis: '拍照识别准确率>85%', experiment: '内测50人测试', metric: '识别准确率', successCriteria: '>85%', priority: 'P0' }, { hypothesis: '推荐满意度>70%', experiment: 'NPS调研', metric: '满意度', successCriteria: '>70%', priority: 'P0' }, { hypothesis: '3步核心流程更活跃', experiment: 'A/B测试', metric: '完成率', successCriteria: '>80%', priority: 'P1' }], timeline: '第1-2周P0 → 第3-4周P1 → 第5-6周P2' } },
          { type: 'json', name: 'step_summaries', version: 1, data: { items: [{ stepNumber: 9, title: '创意爆发', keyInsight: 'SCAMPER产生多个创意方向', topKeywords: ['AI营养师', '过期预警'] }, { stepNumber: 10, title: 'RICE筛选', keyInsight: 'AI拍照推荐RICE最高', topKeywords: ['RICE=720', '优先实现'] }, { stepNumber: 11, title: '供需匹配', keyInsight: '食材识别完美匹配核心需求', topKeywords: ['完美匹配', 'MVP排除'] }, { stepNumber: 12, title: 'MVP定义', keyInsight: '原型模式，核心假设明确', topKeywords: ['原型MVP', '转化>30%'] }, { stepNumber: 13, title: '实验设计', keyInsight: '准确率和满意度是P0', topKeywords: ['准确率>85%', 'A/B测试'] }, { stepNumber: 14, title: '用户旅程', keyInsight: '啊哈时刻=首次拍照出食谱', topKeywords: ['首次拍照', '注册流失'] }, { stepNumber: 15, title: '原型规划', keyInsight: '4页面3步核心流程', topKeywords: ['3步流程', '高保真'] }, { stepNumber: 16, title: '发布准备', keyInsight: '小红书首发，目标首周500', topKeywords: ['小红书', '首周500'] }] } },
        ],
        created_at: '2026-02-20T00:00:00Z',
      },
      {
        id: `gd-${projectId}-3`,
        project_id: projectId,
        gate_number: 3,
        status: 'passed',
        decision_summary: '[GO] 产品接近PMF，单元经济学健康(LTV/CAC=15)。坚持当前方向，重点优化推荐算法和分享机制。',
        artifacts: [
          { type: 'json', name: 'iteration_prd', version: 1, data: { version: 'v2.0', pivotDecision: 'persevere', pivotReason: '核心指标向好，食材识别独特优势明显', updatedOneLiner: '拍冰箱，3秒出食谱 — 你的AI食材管家，越用越懂你', updatedScope: { keep: ['拍照识别食材', '智能食谱推荐', '食谱收藏', '基础营养信息'], add: ['个性化推荐V2', '一键分享食谱卡', '食材过期提醒'], remove: ['视频教学', '社区功能'] }, nextMilestones: [{ milestone: '推荐算法V2上线', deadline: '2026-04-15', owner: '算法团队' }, { milestone: '分享功能上线', deadline: '2026-04-30', owner: '产品团队' }, { milestone: 'DAU破2000', deadline: '2026-05-31', owner: '增长团队' }] } },
          { type: 'json', name: 'pmf_report', version: 1, data: { seanEllisScore: 38, pmfStage: 'approaching', retentionD1: 45, retentionD7: 28, retentionD30: 15, nps: 42, topFeedbackThemes: ['推荐精准度需提升', '食谱种类更多', '拍照识别很惊艳', '想和家人共享'], keyLearnings: ['食材识别是核心差异化能力', '推荐算法需个性化权重', '用户自发在小红书分享', '38%接近但未达PMF门槛'] } },
          { type: 'json', name: 'business_canvas', version: 1, data: { customerSegments: ['25-35岁城市白领', '健康饮食追求者', '做饭新手'], valueProposition: '拍冰箱3秒出食谱，AI让做菜变简单', channels: ['小红书', '微信朋友圈', 'ASO', '健身KOL'], customerRelationships: ['APP智能助手', '微信社群', '每日推送'], revenueStreams: ['高级订阅¥19.9/月', '品牌食材CPS', '营养师咨询'], keyResources: ['AI识别模型', '食谱数据库5000+', '用户行为数据'], keyActivities: ['算法优化', '食谱更新', '用户增长'], keyPartners: ['食材供应商', '营养师团队', '健身APP'], costStructure: ['服务器+AI(40%)', '团队(45%)', '获客(15%)'], unitEconomics: { cac: '¥8', ltv: '¥120', margin: '65%', paybackPeriod: '1.5个月' } } },
          { type: 'json', name: 'growth_flywheel', version: 1, data: { engineType: 'content', loop: [{ step: '用户拍照做菜', metric: '日均拍照', target: '2次/人' }, { step: '做出好菜分享', metric: '分享率', target: '15%' }, { step: '朋友看到想试', metric: '点击率', target: '8%' }, { step: '下载注册使用', metric: '注册转化', target: '25%' }], leveragePoint: '分享环节：当前5%，目标15%', experiments: [{ name: '精美食谱卡分享', iceScore: 648, description: '生成精美食谱卡图片，一键分享' }, { name: '邀请好友得VIP', iceScore: 504, description: '邀请1位好友注册，双方得7天VIP' }, { name: '每周食材挑战赛', iceScore: 378, description: '指定食材，投票获胜得月卡' }] } },
          { type: 'json', name: 'step_summaries', version: 1, data: { items: [{ stepNumber: 17, title: '数据看板', keyInsight: 'AARRR搭建完成，D1留存45%', topKeywords: ['日新增50', 'D7留存28%'] }, { stepNumber: 18, title: '假设验证', keyInsight: '识别超预期92%，推荐需优化', topKeywords: ['准确率92%', '满意度68%'] }, { stepNumber: 19, title: '北极星', keyInsight: '周活拍照次数为北极星', topKeywords: ['周活拍照', '2000WAU'] }, { stepNumber: 20, title: 'PMF诊断', keyInsight: 'SE=38%接近PMF', topKeywords: ['SE=38%', 'NPS=42'] }, { stepNumber: 21, title: '转型决策', keyInsight: 'Persevere坚持', topKeywords: ['坚持', '优化推荐'] }, { stepNumber: 22, title: '增长飞轮', keyInsight: '内容引擎，分享是杠杆', topKeywords: ['内容引擎', '分享率'] }, { stepNumber: 23, title: '路线图', keyInsight: 'Now推荐V2，Next营养追踪', topKeywords: ['推荐V2', '5000DAU'] }, { stepNumber: 24, title: '规模化', keyInsight: 'LTV/CAC=15，食材库是瓶颈', topKeywords: ['LTV/CAC=15', 'Freemium'] }] } },
        ],
        created_at: '2026-03-04T00:00:00Z',
      },
    ]
  }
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
