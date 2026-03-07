'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trophy, Sparkles, Loader2, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import type { GateDef, StepDef } from '@/config/steps'
import { PHASES, getStepDef } from '@/config/steps'

const isClientDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
// Gate 1 components
import { OpportunityMap } from './opportunity-map'
import { ConceptCard } from './concept-card'
import { ValueCanvas } from './value-canvas'
// Gate 2 components
import { PrdDocument } from './prd-document'
import { JourneyMapViz } from './journey-map-viz'
import { SiteMapTree } from './site-map-tree'
import { ExperimentTimeline } from './experiment-timeline'
// Gate 3 components
import { IterationPrd } from './iteration-prd'
import { PmfReportCard } from './pmf-report-card'
import { BusinessCanvasGrid } from './business-canvas-grid'
import { GrowthFlywheelDiagram } from './growth-flywheel-diagram'

type StepResultWithDef = {
  id: string
  step_number: number
  status: string
  consensus_keywords: unknown
  completed_at: string | null
  stepDef: StepDef
}

type GateDecision = {
  id: string
  gate_number: number
  status: string
  decision_summary: string | null
  artifacts: unknown
}

type Project = {
  id: string
  name: string
  description: string | null
  current_step: number
}

// Gate 1 artifact types
type Gate1Artifacts = {
  opportunityMap: {
    title: string
    axes: { x: string; y: string }
    opportunities: Array<{
      name: string; x: number; y: number
      size: 'small' | 'medium' | 'large'; description: string
    }>
  }
  conceptCard: {
    oneLiner: string; targetUser: string; corePain: string
    solution: string; differentiation: string; analogy: string
  }
  valueCanvas: {
    customerJobs: string[]; pains: string[]; gains: string[]
    products: string[]; painRelievers: string[]; gainCreators: string[]
  }
  stepSummaries: Array<{
    stepNumber: number; title: string
    keyInsight: string; topKeywords: string[]
  }>
}

// Gate 2 artifact types
type Gate2Artifacts = {
  prd: {
    productName: string; oneLiner: string; targetUser: string
    problemStatement: string; proposedSolution: string
    mvpScope: { mustHave: string[]; shouldHave: string[]; wontHave: string[] }
    successMetrics: Array<{ metric: string; target: string; timeframe: string }>
    risks: Array<{ risk: string; mitigation: string }>
  }
  journeyMap: {
    persona: string
    stages: Array<{
      name: string; touchpoints: string[]; actions: string[]
      emotions: 'delighted' | 'happy' | 'neutral' | 'frustrated' | 'angry'
      painPoints: string[]; opportunities: string[]
    }>
    momentOfTruth: string
  }
  siteMap: {
    pages: Array<{ name: string; path: string; description: string; children?: string[] }>
    coreFlow: string[]
  }
  experimentPlan: {
    hypotheses: Array<{
      hypothesis: string; experiment: string; metric: string
      successCriteria: string; priority: 'P0' | 'P1' | 'P2'
    }>
    timeline: string
  }
  stepSummaries: Array<{
    stepNumber: number; title: string; keyInsight: string; topKeywords: string[]
  }>
}

// Gate 3 artifact types
type Gate3Artifacts = {
  iterationPrd: {
    version: string; pivotDecision: 'persevere' | 'pivot'; pivotReason?: string
    updatedOneLiner: string
    updatedScope: { keep: string[]; add: string[]; remove: string[] }
    nextMilestones: Array<{ milestone: string; deadline: string; owner: string }>
  }
  pmfReport: {
    seanEllisScore: number; pmfStage: 'pre-pmf' | 'approaching' | 'achieved' | 'exceeded'
    retentionD1: number; retentionD7: number; retentionD30: number; nps: number
    topFeedbackThemes: string[]; keyLearnings: string[]
  }
  businessCanvas: {
    customerSegments: string[]; valueProposition: string; channels: string[]
    customerRelationships: string[]; revenueStreams: string[]; keyResources: string[]
    keyActivities: string[]; keyPartners: string[]; costStructure: string[]
    unitEconomics: { cac: string; ltv: string; margin: string; paybackPeriod: string }
  }
  growthFlywheel: {
    engineType: 'paid' | 'viral' | 'sticky' | 'content'
    loop: Array<{ step: string; metric: string; target: string }>
    leveragePoint: string
    experiments: Array<{ name: string; iceScore: number; description: string }>
  }
  stepSummaries: Array<{
    stepNumber: number; title: string; keyInsight: string; topKeywords: string[]
  }>
}

type AnyArtifacts = Gate1Artifacts | Gate2Artifacts | Gate3Artifacts

const GATE_DESCRIPTIONS: Record<number, string> = {
  1: 'AI 将基于共识关键词，生成机会全景图、概念卡片和价值画布',
  2: 'AI 将基于共识关键词，生成 PRD、用户旅程图、信息架构和实验计划',
  3: 'AI 将基于共识关键词，生成迭代 PRD、PMF 报告、商业画布和增长飞轮',
}

function parseArtifactsFromDb(arts: Array<{ name: string; data: Record<string, unknown> }> | null, gateNumber: number): AnyArtifacts | null {
  if (!arts || arts.length === 0) return null

  if (gateNumber === 1) {
    const opp = arts.find(a => a.name === 'opportunity_map')
    const concept = arts.find(a => a.name === 'concept_card')
    const value = arts.find(a => a.name === 'value_canvas')
    const summaries = arts.find(a => a.name === 'step_summaries')
    if (!opp || !concept || !value || !summaries) return null
    return {
      opportunityMap: opp.data,
      conceptCard: concept.data,
      valueCanvas: value.data,
      stepSummaries: (summaries.data as { items: unknown[] }).items,
    } as unknown as Gate1Artifacts
  }

  if (gateNumber === 2) {
    const prd = arts.find(a => a.name === 'prd')
    const journey = arts.find(a => a.name === 'journey_map')
    const sitemap = arts.find(a => a.name === 'site_map')
    const experiment = arts.find(a => a.name === 'experiment_plan')
    const summaries = arts.find(a => a.name === 'step_summaries')
    if (!prd || !journey || !sitemap || !experiment || !summaries) return null
    return {
      prd: prd.data,
      journeyMap: journey.data,
      siteMap: sitemap.data,
      experimentPlan: experiment.data,
      stepSummaries: (summaries.data as { items: unknown[] }).items,
    } as unknown as Gate2Artifacts
  }

  if (gateNumber === 3) {
    const iterPrd = arts.find(a => a.name === 'iteration_prd')
    const pmf = arts.find(a => a.name === 'pmf_report')
    const canvas = arts.find(a => a.name === 'business_canvas')
    const flywheel = arts.find(a => a.name === 'growth_flywheel')
    const summaries = arts.find(a => a.name === 'step_summaries')
    if (!iterPrd || !pmf || !canvas || !flywheel || !summaries) return null
    return {
      iterationPrd: iterPrd.data,
      pmfReport: pmf.data,
      businessCanvas: canvas.data,
      growthFlywheel: flywheel.data,
      stepSummaries: (summaries.data as { items: unknown[] }).items,
    } as unknown as Gate3Artifacts
  }

  return null
}

function getStepSummaries(artifacts: AnyArtifacts) {
  return (artifacts as { stepSummaries: Array<{ stepNumber: number; title: string; keyInsight: string; topKeywords: string[] }> }).stepSummaries
}

const CONFETTI_COLORS = ['#4ADE80', '#2DD4BF', '#38BDF8', '#A78BFA', '#FB923C', '#F472B6']

function Confetti() {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from({ length: 40 }, (_, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${5 + (i * 2.3) % 90}%`,
            top: '-10px',
            width: `${6 + (i % 3) * 3}px`,
            height: `${6 + (i % 3) * 3}px`,
            backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            animation: `confetti-fall-${i % 3} ${2 + (i % 5) * 0.4}s ease-out ${(i % 8) * 0.15}s forwards`,
            opacity: 0,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall-0 {
          0% { opacity: 1; transform: translateY(0) rotate(0deg) scale(1); }
          100% { opacity: 0; transform: translateY(100vh) rotate(720deg) scale(0.3); }
        }
        @keyframes confetti-fall-1 {
          0% { opacity: 1; transform: translateY(0) rotate(0deg) scale(1) translateX(0); }
          100% { opacity: 0; transform: translateY(100vh) rotate(-540deg) scale(0.3) translateX(40px); }
        }
        @keyframes confetti-fall-2 {
          0% { opacity: 1; transform: translateY(0) rotate(0deg) scale(1) translateX(0); }
          100% { opacity: 0; transform: translateY(100vh) rotate(360deg) scale(0.3) translateX(-30px); }
        }
      `}</style>
    </div>
  )
}

const GATE_CELEBRATION_TEXT: Record<number, string> = {
  1: '你的创新概念已成形，向下滚动查看完整报告',
  2: '产品蓝图已就绪，查看PRD和实验计划',
  3: '商业闭环已完成，查看增长飞轮和PMF报告',
}

export function GateReview({
  project,
  gateDef,
  gateDecision,
  stepResults,
  credits,
}: {
  project: Project
  gateDef: GateDef
  gateDecision: GateDecision
  stepResults: StepResultWithDef[]
  credits: number
  tier: string
}) {
  const router = useRouter()
  const [generating, setGenerating] = useState(false)
  const [deciding, setDeciding] = useState(false)
  const [decisionNote, setDecisionNote] = useState('')
  const isPassed = gateDecision.status === 'passed'
  const isFailed = gateDecision.status === 'failed'

  const existingArtifacts = parseArtifactsFromDb(
    gateDecision.artifacts as Array<{ name: string; data: Record<string, unknown> }> | null,
    gateDef.number
  )
  const [artifacts, setArtifacts] = useState<AnyArtifacts | null>(existingArtifacts)
  const [showCelebration, setShowCelebration] = useState(false)

  useEffect(() => {
    if (showCelebration) {
      const timer = setTimeout(() => setShowCelebration(false), 6000)
      return () => clearTimeout(timer)
    }
  }, [showCelebration])

  const completedSteps = stepResults.filter(s => s.status === 'done')
  const totalSteps = stepResults.length
  const allDone = completedSteps.length === totalSteps

  async function handleGenerate() {
    setGenerating(true)
    try {
      const res = await fetch('/api/gate/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          gateNumber: gateDef.number,
          model: 'minimax',
        }),
      })
      if (res.status === 402) {
        toast.error('积分不足', { description: '请升级套餐' })
        return
      }
      if (!res.ok) throw new Error('Generation failed')
      const data = await res.json()
      setArtifacts(data)
      setShowCelebration(true)
    } catch {
      toast.error('生成失败，请重试')
    } finally {
      setGenerating(false)
    }
  }

  async function handleDecision(decision: 'go' | 'pivot' | 'stop') {
    if (!decisionNote.trim()) {
      toast.error('请填写决策说明')
      return
    }
    setDeciding(true)
    try {
      if (isClientDemo) {
        // Demo mode: show success and navigate without API call
        toast.success(
          decision === 'go' ? 'Gate 通过！继续前进' :
          decision === 'pivot' ? 'Gate 通过（调整方向）' :
          '项目已归档'
        )
        router.push(`/project/${project.id}`)
        return
      }
      const res = await fetch('/api/trpc/gate.decide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          json: {
            projectId: project.id,
            gateNumber: gateDef.number,
            decision,
            summary: decisionNote,
          },
        }),
      })
      if (!res.ok) throw new Error('Decision failed')
      toast.success(
        decision === 'go' ? 'Gate 通过！继续前进' :
        decision === 'pivot' ? 'Gate 通过（调整方向）' :
        '项目已归档'
      )
      router.push(`/project/${project.id}`)
      router.refresh()
    } catch {
      toast.error('决策提交失败')
    } finally {
      setDeciding(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-3 border-b pb-4">
        <Link href={`/project/${project.id}`}>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <Trophy className="h-6 w-6 text-emerald-400" />
        <div className="flex-1">
          <h1 className="text-xl font-bold">
            GATE {gateDef.number} -- {gateDef.nameZh}
          </h1>
          <p className="text-sm text-muted-foreground">{gateDef.name} | {project.name}</p>
        </div>
        <Badge
          variant={isPassed ? 'default' : isFailed ? 'destructive' : 'secondary'}
          className="text-sm"
        >
          {isPassed ? '已通过' : isFailed ? '未通过' : '待审查'}
        </Badge>
      </div>

      {/* Step completion overview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">步骤完成情况</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${(completedSteps.length / totalSteps) * 100}%` }}
              />
            </div>
            <span className="text-sm text-muted-foreground">
              {completedSteps.length}/{totalSteps}
            </span>
          </div>
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
            {stepResults.map(sr => {
              const keywords = (sr.consensus_keywords as Array<{ text: string; confirmed: boolean }>) ?? []
              const confirmed = keywords.filter(k => k.confirmed)
              return (
                <Card key={sr.step_number} className={sr.status !== 'done' ? 'opacity-50' : ''}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono text-muted-foreground">
                        {String(sr.step_number).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium">{sr.stepDef.nameZh}</span>
                      {sr.status === 'done' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </div>
                    {sr.stepDef.framework && (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 mb-1.5">
                        {sr.stepDef.framework}
                      </Badge>
                    )}
                    {confirmed.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {confirmed.slice(0, 4).map((kw, i) => (
                          <Badge key={i} className="text-[10px] px-1.5 py-0">
                            {kw.text}
                          </Badge>
                        ))}
                        {confirmed.length > 4 && (
                          <span className="text-[10px] text-muted-foreground">
                            +{confirmed.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Generate artifacts */}
      {!artifacts && !isPassed && !isFailed && (
        <Card>
          <CardContent className="p-6 text-center">
            <Sparkles className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">生成 Gate {gateDef.number} 产出物</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {GATE_DESCRIPTIONS[gateDef.number]}
            </p>
            <Button
              onClick={handleGenerate}
              disabled={generating || !allDone}
              size="lg"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  生成产出物（消耗 1 积分）
                </>
              )}
            </Button>
            {!allDone && (
              <p className="text-xs text-amber-400 mt-2">
                请先完成所有步骤再生成产出物
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              当前积分: {credits}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Confetti overlay */}
      {showCelebration && <Confetti />}

      {/* Artifact display */}
      {artifacts && (
        <div className="space-y-6">
          {/* Celebration banner */}
          {showCelebration && (
            <div className="relative overflow-hidden rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-primary/10 to-cyan-500/10 p-6 text-center animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.15),transparent_70%)]" />
              <Trophy className="h-10 w-10 text-emerald-400 mx-auto mb-3 animate-bounce" />
              <h2 className="text-xl font-bold text-emerald-400 mb-1">
                Gate {gateDef.number} 产出物已生成！
              </h2>
              <p className="text-sm text-muted-foreground">
                {GATE_CELEBRATION_TEXT[gateDef.number]}
              </p>
            </div>
          )}

          {/* Step summaries (common to all gates) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">步骤洞察摘要</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {getStepSummaries(artifacts).map(s => (
                  <div key={s.stepNumber} className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-muted-foreground">
                        {String(s.stepNumber).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-semibold">{s.title}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{s.keyInsight}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {s.topKeywords.map((kw, i) => (
                        <Badge key={i} variant="secondary" className="text-[10px]">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Gate-specific visualizations */}
          {gateDef.number === 1 && (() => {
            const a = artifacts as Gate1Artifacts
            return (
              <>
                <ConceptCard data={a.conceptCard} />
                <ValueCanvas data={a.valueCanvas} />
                <OpportunityMap data={a.opportunityMap} />
              </>
            )
          })()}

          {gateDef.number === 2 && (() => {
            const a = artifacts as Gate2Artifacts
            return (
              <>
                <PrdDocument data={a.prd} />
                <JourneyMapViz data={a.journeyMap} />
                <SiteMapTree data={a.siteMap} />
                <ExperimentTimeline data={a.experimentPlan} />
              </>
            )
          })()}

          {gateDef.number === 3 && (() => {
            const a = artifacts as Gate3Artifacts
            return (
              <>
                <IterationPrd data={a.iterationPrd} />
                <PmfReportCard data={a.pmfReport} />
                <BusinessCanvasGrid data={a.businessCanvas} />
                <GrowthFlywheelDiagram data={a.growthFlywheel} />
              </>
            )
          })()}

          {/* Regenerate button */}
          <div className="text-center">
            <Button variant="outline" onClick={handleGenerate} disabled={generating}>
              <RotateCcw className="h-4 w-4 mr-2" />
              重新生成
            </Button>
          </div>
        </div>
      )}

      {/* Decision panel */}
      {artifacts && !isPassed && !isFailed && (
        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Gate 决策</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="请描述你的决策理由..."
              value={decisionNote}
              onChange={e => setDecisionNote(e.target.value)}
              rows={3}
            />
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => handleDecision('go')}
                disabled={deciding}
              >
                {deciding ? <Loader2 className="h-4 w-4 animate-spin" /> : 'GO -- 继续前进'}
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                onClick={() => handleDecision('pivot')}
                disabled={deciding}
              >
                PIVOT -- 调整方向
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/10"
                onClick={() => handleDecision('stop')}
                disabled={deciding}
              >
                STOP -- 暂停项目
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Already decided */}
      {(isPassed || isFailed) && gateDecision.decision_summary && (
        <Card className={isPassed ? 'border-emerald-500/30' : 'border-red-500/30'}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              {isPassed ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="font-semibold">
                {isPassed ? '已通过' : '未通过'}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{gateDecision.decision_summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Next phase preview for passed gates */}
      {isPassed && gateDef.number < 3 && (() => {
        const nextPhaseIndex = gateDef.number * 2 // Gate 1 -> Phase 3, Gate 2 -> Phase 5
        const nextPhase = PHASES[nextPhaseIndex]
        const followPhase = PHASES[nextPhaseIndex + 1]
        if (!nextPhase) return null
        return (
          <Card className="border-primary/20">
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold mb-3">接下来的旅程</h3>
              <div className="grid gap-2 md:grid-cols-2">
                {[nextPhase, followPhase].filter(Boolean).map(phase => (
                  <div key={phase.number} className="rounded-lg border p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ backgroundColor: phase.color + '20', color: phase.color }}
                      >
                        {phase.number}
                      </div>
                      <span className="text-sm font-medium">{phase.nameZh} -- {phase.name}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {phase.steps.map(stepNum => {
                        const sd = getStepDef(stepNum)
                        return (
                          <Badge key={stepNum} variant="outline" className="text-[10px]">
                            {sd.nameZh}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-center">
                <Link href={`/project/${project.id}`}>
                  <Button size="sm">
                    继续推进
                    <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )
      })()}
    </div>
  )
}
