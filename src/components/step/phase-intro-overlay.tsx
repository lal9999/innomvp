'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trophy, ChevronRight } from 'lucide-react'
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

type Props = {
  phase: Phase
  steps: StepDef[]
  nextGate: GateDef | undefined
  projectId: string
  onDismiss: () => void
}

export function PhaseIntroOverlay({ phase, steps, nextGate, projectId, onDismiss }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const key = `phase_intro_seen_${projectId}_${phase.number}`
    if (!localStorage.getItem(key)) {
      setShow(true)
      const timer = setTimeout(() => dismiss(), 8000)
      return () => clearTimeout(timer)
    }
  }, [projectId, phase.number])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && show) dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show])

  function dismiss() {
    localStorage.setItem(`phase_intro_seen_${projectId}_${phase.number}`, 'true')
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
            {/* Close */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-8 text-muted-foreground hover:text-foreground"
              onClick={dismiss}
            >
              <X className="h-5 w-5" />
            </Button>

            {/* Phase badge */}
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

            {/* Objective */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.8 }}
              className="text-lg text-center text-muted-foreground mb-10"
            >
              {PHASE_OBJECTIVES[phase.number]}
            </motion.p>

            {/* 4 Step Cards */}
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

            {/* Gate preview */}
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

            {/* Start button */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 6.5, duration: 0.8 }}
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
