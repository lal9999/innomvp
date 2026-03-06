'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, X, Zap } from 'lucide-react'

const TIERS = [
  {
    key: 'free',
    name: '免费版',
    price: '¥0',
    period: '',
    description: '体验方法论，看看是否适合你。',
    features: [
      { text: '100 积分', included: true },
      { text: '步骤 1-8 可用', included: true },
      { text: 'MiniMax AI 引擎', included: true },
      { text: '基础步骤产出', included: true },
      { text: '1 个项目', included: true },
      { text: '全部 24 步', included: false },
      { text: 'Claude 高级模型', included: false },
    ],
  },
  {
    key: 'premium',
    name: '高级版',
    price: '¥128',
    period: '/月',
    description: '从想法到MVP的完整旅程。',
    highlight: true,
    features: [
      { text: '300 积分/月', included: true },
      { text: '全部 24 步 + 3 关卡', included: true },
      { text: 'MiniMax + Claude 4.6', included: true },
      { text: '可视化产出卡片', included: true },
      { text: '2 个项目', included: true },
      { text: '版本历史', included: true },
      { text: '教练推理可见 (CoT)', included: false },
    ],
  },
  {
    key: 'flagship',
    name: '旗舰版',
    price: '¥688',
    period: '/月',
    description: '完全透明，最大算力。',
    features: [
      { text: '1,600 积分/月', included: true },
      { text: '全部 24 步 + 3 关卡', included: true },
      { text: 'Claude 4.6 优先', included: true },
      { text: '教练推理可见 (CoT)', included: true },
      { text: '5 个项目', included: true },
      { text: '积分加购', included: true },
      { text: '优先支持', included: true },
    ],
  },
]

export default function PricingPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">套餐与定价</h1>
        <p className="text-muted-foreground mt-1">选择适合你创新阶段的方案</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {TIERS.map(tier => (
          <Card key={tier.key} className={tier.highlight ? 'border-primary ring-1 ring-primary/20' : ''}>
            <CardHeader>
              {tier.highlight && (
                <Badge className="w-fit mb-2">推荐</Badge>
              )}
              <CardTitle className="text-lg">{tier.name}</CardTitle>
              <div className="mt-2">
                <span className="text-3xl font-bold">{tier.price}</span>
                {tier.period && <span className="text-sm text-muted-foreground">{tier.period}</span>}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{tier.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {tier.features.map(feature => (
                  <li key={feature.text} className="flex items-center gap-2 text-sm">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    )}
                    <span className={feature.included ? '' : 'text-muted-foreground/50'}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Credit explanation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            积分机制
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4 text-center">
              <p className="text-2xl font-bold text-emerald-400">1</p>
              <p className="text-sm text-muted-foreground mt-1">积分 / 步 (MiniMax)</p>
              <p className="text-xs text-muted-foreground mt-0.5">轻量级 AI 教练</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-2xl font-bold text-cyan-400">5</p>
              <p className="text-sm text-muted-foreground mt-1">积分 / 步 (Claude)</p>
              <p className="text-xs text-muted-foreground mt-0.5">高级推理能力</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-2xl font-bold text-amber-400">1</p>
              <p className="text-sm text-muted-foreground mt-1">积分 / Gate 生成</p>
              <p className="text-xs text-muted-foreground mt-0.5">结构化产出物</p>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-4">
            所有套餐包含<strong className="text-foreground">双AI引擎</strong>：MiniMax（1积分/回复）快速探索，Claude 4.6（5积分/回复）深度分析。<strong className="text-foreground">积分加购</strong>随时可用。
          </p>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>需要企业版或有定价建议？<span className="text-primary cursor-pointer hover:underline">联系我们</span></p>
      </div>
    </div>
  )
}
