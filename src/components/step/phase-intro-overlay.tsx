'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trophy, ChevronRight, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Phase, StepDef, GateDef } from '@/config/steps'

const PHASE_OBJECTIVES: Record<number, string> = {
  1: '扫描外部环境，捕捉用户需求，构建画像，筛选机会',
  2: '分析竞争格局，定义价值主张，提炼产品概念，绘制机会地图',
  3: '爆发创意想法，评分筛选，匹配供需关系，选择MVP类型',
  4: '设计实验方案，绘制用户旅程，构建原型，准备首次发布',
  5: '搭建数据看板，验证假设，定义成功指标，诊断产品市场匹配',
  6: '决策转型或坚持，设计增长飞轮，规划演进路线，准备规模化扩张',
}

export type OverlayMode = 'phase' | 'gate-journey' | 'gate-progress'

type BaseProps = {
  projectId: string
  onDismiss: () => void
}

type PhaseProps = BaseProps & {
  mode: 'phase'
  phase: Phase
  steps: StepDef[]
  nextGate: GateDef | undefined
}

type GateJourneyProps = BaseProps & {
  mode: 'gate-journey'
  gate: GateDef
  phases: [Phase, Phase]
  gateSteps: StepDef[]
}

type GateProgressProps = BaseProps & {
  mode: 'gate-progress'
  gate: GateDef
  phases: [Phase, Phase]
  gateSteps: StepDef[]
}

type Props = PhaseProps | GateJourneyProps | GateProgressProps

export function PhaseIntroOverlay(props: Props) {
  const { mode, projectId, onDismiss } = props
  const [show, setShow] = useState(false)

  const storageKey = mode === 'phase'
    ? `phase_intro_seen_${projectId}_${props.phase.number}`
    : `gate_intro_seen_${projectId}_${mode}_${props.gate.number}`

  useEffect(() => {
    if (!localStorage.getItem(storageKey)) {
      setShow(true)
      const timer = setTimeout(() => dismiss(), 12000)
      return () => clearTimeout(timer)
    }
  }, [storageKey])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && show) dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show])

  function dismiss() {
    localStorage.setItem(storageKey, 'true')
    setShow(false)
    onDismiss()
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={dismiss}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-3xl w-full px-8" onClick={e => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-8 text-muted-foreground hover:text-foreground"
              onClick={dismiss}
            >
              <X className="h-5 w-5" />
            </Button>

            {mode === 'phase' && <PhaseContent {...props as PhaseProps} />}
            {mode === 'gate-journey' && <GateJourneyContent {...props as GateJourneyProps} />}
            {mode === 'gate-progress' && <GateProgressContent {...props as GateProgressProps} />}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: mode === 'phase' ? 6.5 : 5.5, duration: 0.8 }}
              className="text-center mt-6"
            >
              <Button variant="outline" size="lg" onClick={dismiss}>
                开始探索 <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Original single-phase view */
function PhaseContent({ phase, steps, nextGate }: PhaseProps) {
  return (
    <>
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8, type: 'spring', stiffness: 120 }}
        className="text-center mb-8"
      >
        <div
          className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
          style={{
            background: `linear-gradient(135deg, ${phase.color}, ${phase.color}cc)`,
            boxShadow: `0 0 48px ${phase.color}55`,
          }}
        >
          <span className="text-3xl font-bold text-white">P{phase.number}</span>
        </div>
        <h2 className="text-4xl font-bold">{phase.nameZh} / {phase.name}</h2>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="text-lg text-center text-muted-foreground mb-10"
      >
        {PHASE_OBJECTIVES[phase.number]}
      </motion.p>

      <div className="grid grid-cols-2 gap-4 mb-10">
        {steps.map((step, i) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.5 + i * 0.6, duration: 0.5, type: 'spring', stiffness: 100 }}
            className="bg-card border rounded-lg p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="secondary"
                className="text-xs"
                style={{ borderColor: phase.color, color: phase.color }}
              >
                {String(step.number).padStart(2, '0')}
              </Badge>
              <span className="font-semibold">{step.nameZh}</span>
              {step.framework && (
                <Badge variant="outline" className="text-xs ml-auto">{step.framework}</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{step.objectiveZh}</p>
          </motion.div>
        ))}
      </div>

      {nextGate && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 5.5, duration: 0.8 }}
          className="flex items-center justify-center gap-3 p-4 rounded-lg border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-primary/10"
        >
          <Trophy className="h-5 w-5 text-emerald-500" />
          <span className="text-sm font-medium">
            完成本阶段后解锁 <strong className="text-emerald-500">Gate {nextGate.number}</strong>: {nextGate.nameZh}
          </span>
        </motion.div>
      )}
    </>
  )
}

/** Gate journey: shows full 8-step overview across 2 phases */
function GateJourneyContent({ gate, phases, gateSteps }: GateJourneyProps) {
  const [p1, p2] = phases
  const phase1Steps = gateSteps.filter(s => p1.steps.includes(s.number))
  const phase2Steps = gateSteps.filter(s => p2.steps.includes(s.number))

  return (
    <>
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8, type: 'spring', stiffness: 120 }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-3 bg-gradient-to-br from-emerald-500 to-primary"
          style={{ boxShadow: '0 0 48px rgba(52,211,153,0.3)' }}
        >
          <Trophy className="h-7 w-7 text-white" />
        </div>
        <h2 className="text-3xl font-bold">Gate {gate.number} 旅程</h2>
        <p className="text-muted-foreground mt-1">{gate.nameZh}</p>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="text-sm text-center text-muted-foreground mb-8"
      >
        完成以下 8 个步骤，解锁 Gate {gate.number} 审查
      </motion.p>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Phase 1 column */}
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.5 }}
            className="flex items-center gap-2 mb-3"
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: p1.color }}
            >
              {p1.number}
            </div>
            <span className="text-sm font-semibold">{p1.nameZh} / {p1.name}</span>
          </motion.div>
          <div className="space-y-2">
            {phase1Steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.6 + i * 0.3, duration: 0.4 }}
                className="bg-card border rounded-lg p-3"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs" style={{ borderColor: p1.color, color: p1.color }}>
                    {String(step.number).padStart(2, '0')}
                  </Badge>
                  <span className="text-sm font-medium">{step.nameZh}</span>
                  {step.framework && <Badge variant="outline" className="text-[10px] ml-auto">{step.framework}</Badge>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Phase 2 column */}
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.5 }}
            className="flex items-center gap-2 mb-3"
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: p2.color }}
            >
              {p2.number}
            </div>
            <span className="text-sm font-semibold">{p2.nameZh} / {p2.name}</span>
          </motion.div>
          <div className="space-y-2">
            {phase2Steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 2.8 + i * 0.3, duration: 0.4 }}
                className="bg-card border rounded-lg p-3"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs" style={{ borderColor: p2.color, color: p2.color }}>
                    {String(step.number).padStart(2, '0')}
                  </Badge>
                  <span className="text-sm font-medium">{step.nameZh}</span>
                  {step.framework && <Badge variant="outline" className="text-[10px] ml-auto">{step.framework}</Badge>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Gate unlock preview */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 4.5, duration: 0.8 }}
        className="flex items-center justify-center gap-3 p-4 rounded-lg border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-primary/10"
      >
        <Trophy className="h-5 w-5 text-emerald-500" />
        <span className="text-sm font-medium">
          完成 8 步后解锁 <strong className="text-emerald-500">Gate {gate.number}</strong>: {gate.nameZh}
        </span>
      </motion.div>
    </>
  )
}

/** Gate progress: Phase 1 completed + Phase 2 starting */
function GateProgressContent({ gate, phases, gateSteps }: GateProgressProps) {
  const [p1, p2] = phases
  const phase1Steps = gateSteps.filter(s => p1.steps.includes(s.number))
  const phase2Steps = gateSteps.filter(s => p2.steps.includes(s.number))

  return (
    <>
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8, type: 'spring', stiffness: 120 }}
        className="text-center mb-6"
      >
        <h2 className="text-3xl font-bold">Gate {gate.number} 进度</h2>
        <p className="text-muted-foreground mt-1">第一阶段已完成，进入第二阶段</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Phase 1 — completed */}
        <div className="opacity-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="flex items-center gap-2 mb-3"
          >
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <span className="text-sm font-semibold">{p1.nameZh} / {p1.name}</span>
            <Badge variant="secondary" className="text-[10px] ml-auto">已完成</Badge>
          </motion.div>
          <div className="space-y-2">
            {phase1Steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 + i * 0.15, duration: 0.3 }}
                className="bg-card/50 border rounded-lg p-3"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span className="text-sm text-muted-foreground">{step.nameZh}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Phase 2 — starting */}
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8, duration: 0.5 }}
            className="flex items-center gap-2 mb-3"
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: p2.color }}
            >
              {p2.number}
            </div>
            <span className="text-sm font-semibold">{p2.nameZh} / {p2.name}</span>
            <Badge className="text-[10px] ml-auto">进行中</Badge>
          </motion.div>
          <div className="space-y-2">
            {phase2Steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 2.2 + i * 0.3, duration: 0.4 }}
                className="bg-card border rounded-lg p-3"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs" style={{ borderColor: p2.color, color: p2.color }}>
                    {String(step.number).padStart(2, '0')}
                  </Badge>
                  <span className="text-sm font-medium">{step.nameZh}</span>
                  {step.framework && <Badge variant="outline" className="text-[10px] ml-auto">{step.framework}</Badge>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 4, duration: 0.8 }}
        className="flex items-center justify-center gap-3 p-4 rounded-lg border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-primary/10"
      >
        <Trophy className="h-5 w-5 text-emerald-500" />
        <span className="text-sm font-medium">
          再完成 4 步即可解锁 <strong className="text-emerald-500">Gate {gate.number}</strong>: {gate.nameZh}
        </span>
      </motion.div>
    </>
  )
}
