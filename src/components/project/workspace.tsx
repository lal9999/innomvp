'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PHASES, GATES, EXPERT_STEPS, EXPERT_GATES, getPhaseForStep, getStepDef, getExpertStepDef, TIER_LIMITS } from '@/config/steps'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Lock, CheckCircle2, PlayCircle, ChevronRight, ChevronDown, Trophy, Target } from 'lucide-react'
import { cn } from '@/lib/utils'

type StepResult = {
  id: string
  step_number: number
  status: string
  consensus_keywords: unknown
  completed_at: string | null
}

type GateDecision = {
  id: string
  gate_number: number
  status: string
}

type Project = {
  id: string
  name: string
  description: string | null
  current_step: number
  status: string
  mode?: 'standard' | 'expert'
  step_results: StepResult[]
  gate_decisions: GateDecision[]
}

export function ProjectWorkspace({
  project,
  tier,
  credits,
}: {
  project: Project
  tier: string
  credits: number
}) {
  const isExpert = project.mode === 'expert'
  const maxStepForMode = isExpert ? 6 : 24
  const clampedStep = Math.min(project.current_step, maxStepForMode)
  const currentPhase = isExpert
    ? PHASES.find(p => p.number === (EXPERT_STEPS.find(s => s.number === clampedStep)?.phase ?? 1))!
    : getPhaseForStep(clampedStep)
  const currentStep = isExpert ? getExpertStepDef(clampedStep) : getStepDef(clampedStep)
  const maxStep = isExpert ? 6 : (TIER_LIMITS[tier as keyof typeof TIER_LIMITS]?.maxStep ?? 8)

  function getStepStatus(stepNum: number): 'done' | 'active' | 'locked' | 'tier-locked' {
    if (stepNum > maxStep) return 'tier-locked'
    const result = project.step_results.find(r => r.step_number === stepNum)
    if (result?.status === 'done') return 'done'
    if (stepNum === project.current_step) return 'active'
    if (stepNum < project.current_step) return 'done'
    return 'locked'
  }

  function getGateStatus(gateNum: number): string {
    const decision = project.gate_decisions.find(g => g.gate_number === gateNum)
    return decision?.status ?? 'locked'
  }

  const [showAllPhases, setShowAllPhases] = useState(false)

  // Find the next gate for countdown
  const gatesForMode = isExpert ? EXPERT_GATES : GATES
  const nextGate = gatesForMode.find(g => g.afterStep >= project.current_step)
  const stepsToNextGate = nextGate ? nextGate.afterStep - project.current_step + 1 : 0

  const gateColorMap: Record<number, { bg: string; text: string; label: string }> = {
    1: { bg: 'from-emerald-500/15 to-green-500/15', text: 'text-emerald-400', label: 'ready' },
    2: { bg: 'from-teal-500/15 to-cyan-500/15', text: 'text-teal-400', label: 'mid' },
    3: { bg: 'from-sky-600/15 to-cyan-500/15', text: 'text-cyan-300', label: 'final' },
  }

  return (
    <div className="space-y-6">
      {/* Project header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
          {project.description && (
            <p className="text-muted-foreground mt-1">{project.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            {isExpert && (
              <Badge variant="outline" className="text-xs border-amber-500/50 text-amber-500">
                专家快车道
              </Badge>
            )}
            <Badge style={{ borderColor: currentPhase.color, color: currentPhase.color }}>
              {currentPhase.nameZh} · {currentPhase.name}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {project.current_step > maxStepForMode
                ? (isExpert ? '已完成全部6步' : '已完成全部24步')
                : `当前：第${project.current_step}步 ${currentStep.nameZh}`}
            </span>
          </div>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <p>{credits} 积分</p>
          <p className="capitalize">{tier} 版</p>
        </div>
      </div>

      {/* Gate countdown */}
      {nextGate && project.current_step <= maxStepForMode && (
        <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <Target className="h-5 w-5 text-primary shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              距离 Gate {nextGate.number}（{nextGate.nameZh}）还有 <span className="text-primary font-bold">{stepsToNextGate}</span> 步
            </p>
            <div className="flex gap-1 mt-1.5">
              {Array.from({ length: isExpert
                ? nextGate.afterStep - (nextGate.afterStep <= 2 ? 0 : nextGate.afterStep <= 4 ? 2 : 4)
                : nextGate.afterStep - (nextGate.afterStep <= 8 ? 0 : nextGate.afterStep <= 16 ? 8 : 16) }, (_, i) => {
                const stepNum = isExpert
                  ? (nextGate.afterStep <= 2 ? 0 : nextGate.afterStep <= 4 ? 2 : 4) + i + 1
                  : (nextGate.afterStep <= 8 ? 0 : nextGate.afterStep <= 16 ? 8 : 16) + i + 1
                const isDone = stepNum < project.current_step
                const isCurrent = stepNum === project.current_step
                return (
                  <div
                    key={i}
                    className={cn(
                      'h-1.5 flex-1 rounded-full transition-all',
                      isDone ? 'bg-primary' : isCurrent ? 'bg-primary/50 animate-pulse' : 'bg-muted'
                    )}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Expert mode: 6 steps linear layout */}
      {isExpert ? (
        <>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {EXPERT_STEPS.map(step => {
              const status = getStepStatus(step.number)
              const isClickable = status === 'active' || status === 'done'
              const phase = getPhaseForStep(step.phase)
              const gate = EXPERT_GATES.find(g => g.afterStep === step.number)
              const cardContent = (
                <Card
                  className={cn(
                    'transition-all',
                    isClickable && 'cursor-pointer hover:border-primary/40',
                    status === 'active' && 'border-primary ring-2 ring-primary/30 shadow-lg shadow-primary/5',
                    status === 'done' && 'opacity-80',
                    status === 'locked' && 'opacity-50',
                  )}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold"
                          style={{ backgroundColor: phase.color + '20', color: phase.color }}
                        >
                          {step.number}
                        </div>
                        <span className="text-sm font-medium">{step.nameZh}</span>
                      </div>
                      {status === 'done' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {status === 'active' && <ChevronRight className="h-4 w-4 text-primary" />}
                      {status === 'locked' && <Lock className="h-4 w-4 text-muted-foreground" />}
                    </div>
                    <p className="text-xs text-muted-foreground">{step.objectiveZh}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {step.frameworks.map(fw => (
                        <Badge key={fw} variant="outline" className="text-[10px] px-1.5 py-0">
                          {fw}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-[10px] text-muted-foreground/60 mt-1.5">
                      整合标准步骤 {step.consolidatedSteps.join(', ')}
                    </p>
                  </CardContent>
                </Card>
              )
              return (
                <div key={step.number}>
                  {isClickable ? (
                    <Link href={`/project/${project.id}/step/${step.number}`}>{cardContent}</Link>
                  ) : (
                    cardContent
                  )}
                  {/* Gate after this step */}
                  {gate && (() => {
                    const gateStatus = getGateStatus(gate.number)
                    const isGateClickable = gateStatus === 'ready' || gateStatus === 'passed' || gateStatus === 'failed'
                    const gateBar = (
                      <div
                        className={cn(
                          'rounded-lg p-2.5 mt-2 flex items-center justify-between bg-gradient-to-r',
                          gateColorMap[gate.number].bg,
                          isGateClickable && 'cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all',
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <Trophy className={cn('h-4 w-4', gateColorMap[gate.number].text)} />
                          <p className={cn('text-xs font-medium', gateColorMap[gate.number].text)}>
                            GATE {gate.number} — {gate.nameZh}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-[10px]">
                          {gateStatus === 'passed' ? '已通过' :
                           gateStatus === 'failed' ? '未通过' :
                           gateStatus === 'ready' ? '待审查' : '待解锁'}
                        </Badge>
                      </div>
                    )
                    return isGateClickable ? (
                      <Link href={`/project/${project.id}/gate/${gate.number}`}>{gateBar}</Link>
                    ) : gateBar
                  })()}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <>
          {/* Standard mode: Phase timeline */}
          {PHASES.map(phase => {
            const gate = GATES.find(g => g.afterStep === phase.steps[phase.steps.length - 1])
            const isActive = phase.number === currentPhase.number
            const isPast = phase.number < currentPhase.number
            const isFarFuture = phase.number > currentPhase.number + 1

            // Collapse far-future phases unless expanded
            if (isFarFuture && !showAllPhases) return null

            return (
              <div key={phase.number}>
                {/* Phase header */}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: phase.color + '20',
                      color: phase.color,
                    }}
                  >
                    {phase.number}
                  </div>
                  <h2 className="text-base font-semibold">
                    {phase.nameZh} · {phase.name}
                  </h2>
                  {isPast && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {isActive && <PlayCircle className="h-4 w-4 text-primary animate-pulse" />}
                </div>

                {/* Steps grid */}
                <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4 mb-3">
                  {phase.steps.map(stepNum => {
                    const step = getStepDef(stepNum)
                    const status = getStepStatus(stepNum)
                    const isClickable = status === 'active' || status === 'done'
                    const cardContent = (
                      <Card
                        className={cn(
                          'transition-all',
                          isClickable && 'cursor-pointer hover:border-primary/40',
                          status === 'active' && 'border-primary ring-2 ring-primary/30 shadow-lg shadow-primary/5',
                          status === 'done' && 'opacity-80',
                          status === 'locked' && 'opacity-50',
                          status === 'tier-locked' && 'opacity-30',
                        )}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-muted-foreground">
                                {String(stepNum).padStart(2, '0')}
                              </span>
                              <span className="text-sm font-medium">{step.nameZh}</span>
                            </div>
                            {status === 'done' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                            {status === 'active' && <ChevronRight className="h-3.5 w-3.5 text-primary" />}
                            {(status === 'locked' || status === 'tier-locked') && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{step.objectiveZh}</p>
                          {step.framework && (
                            <Badge variant="outline" className="mt-1.5 text-[10px] px-1.5 py-0">
                              {step.framework}
                            </Badge>
                          )}
                        </CardContent>
                      </Card>
                    )
                    return isClickable ? (
                      <Link key={stepNum} href={`/project/${project.id}/step/${stepNum}`}>
                        {cardContent}
                      </Link>
                    ) : (
                      <div key={stepNum}>{cardContent}</div>
                    )
                  })}
                </div>

                {/* Gate */}
                {gate && (() => {
                  const status = getGateStatus(gate.number)
                  const isGateClickable = status === 'ready' || status === 'passed' || status === 'failed'
                  const gateBar = (
                    <div
                      className={cn(
                        'rounded-lg p-3 mb-4 flex items-center justify-between bg-gradient-to-r',
                        gateColorMap[gate.number].bg,
                        isGateClickable && 'cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all',
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Trophy className={cn('h-5 w-5', gateColorMap[gate.number].text)} />
                        <div>
                          <p className={cn('text-sm font-medium', gateColorMap[gate.number].text)}>
                            GATE {gate.number} — {gate.nameZh}
                          </p>
                          <p className="text-xs text-muted-foreground">{gate.name}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {status === 'passed' ? '已通过' :
                         status === 'failed' ? '未通过' :
                         status === 'ready' ? '待审查' : '待解锁'}
                      </Badge>
                    </div>
                  )
                  return isGateClickable ? (
                    <Link href={`/project/${project.id}/gate/${gate.number}`}>{gateBar}</Link>
                  ) : gateBar
                })()}
              </div>
            )
          })}

          {/* Show more / less phases toggle */}
          {currentPhase.number < 5 && (
            <Button
              variant="ghost"
              onClick={() => setShowAllPhases(!showAllPhases)}
              className="w-full text-sm text-muted-foreground"
            >
              {showAllPhases ? (
                <>收起后续阶段</>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 mr-1" />
                  展开后续阶段（{6 - Math.min(currentPhase.number + 1, 6)} 个）
                </>
              )}
            </Button>
          )}
        </>
      )}
    </div>
  )
}
