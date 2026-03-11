'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import type { UIMessage } from 'ai'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Zap, CheckCircle2, Trophy, ChevronRight, MessageCircle, Lightbulb } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ChatPanel } from '@/components/chat/chat-panel'
import { ChatInput } from '@/components/chat/chat-input'
import { ConsensusSidebar, type ConsensusKeyword, type PreviousStepInsight } from '@/components/chat/consensus-sidebar'
import { ModelSelector } from '@/components/chat/model-selector'
import { getPhaseForStep, getGateAfterStep, getExpertGateAfterStep, getGateForStep, getGatePhases, getGateSteps, STEPS, GATES, PHASES, TIER_FEATURES, type StepDef, type TierName } from '@/config/steps'
import { PhaseIntroOverlay, type OverlayMode } from './phase-intro-overlay'
import type { AiMode } from '@/config/prompts/base'
import { createClient } from '@/lib/supabase/client'
import { parseStructuredOutput, mergeKeywords } from '@/lib/parse-structured'
import { toast } from 'sonner'

const isClientDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')

// Starter suggestions per step (first 2-3 topics to guide the user)
const STEP_SUGGESTIONS: Record<number, string[]> = {
  1: ['我想做一个面向年轻人的产品', '帮我分析这个行业的趋势', '我有一个想法但不确定方向'],
  2: ['我的目标用户经常抱怨...', '用户最大的痛点是什么', '帮我梳理用户需求'],
  3: ['我的用户画像是...', '目标用户的日常场景', '帮我分析用户特征'],
  4: ['哪些需求最重要', '用户最核心的需求是', '帮我做需求优先级排序'],
  5: ['目前市场上有哪些竞品', '我的竞品主要是...', '帮我分析竞争格局'],
  6: ['我的核心价值主张是', '用户为什么会选我', '帮我提炼价值主张'],
  7: ['用一句话描述我的产品', '帮我提炼产品概念', '我想要的差异化是'],
  8: ['帮我梳理机会全景', '最大的机会点在哪', '我看到了这些机会'],
}

type Project = {
  id: string
  name: string
  description: string | null
  current_step: number
}

/** Extract text content from UIMessage parts */
function getMessageText(msg: UIMessage): string {
  return msg.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map(p => p.text)
    .join('')
}

export function StepWorkspace({
  project,
  stepDef,
  stepResultId,
  initialMessages,
  credits: initialCredits,
  tier,
  previousInsights,
  mode,
}: {
  project: Project
  stepDef: StepDef
  stepResultId: string
  initialMessages: Array<{ role: string; content: string }>
  credits: number
  tier: string
  previousInsights?: PreviousStepInsight[]
  mode?: 'standard' | 'expert'
}) {
  const isExpert = mode === 'expert'
  const phase = isExpert ? PHASES.find(p => p.number === stepDef.phase)! : getPhaseForStep(stepDef.number)
  const router = useRouter()
  const [keywords, setKeywords] = useState<ConsensusKeyword[]>([])
  const [subQuestionsCompleted, setSubQuestionsCompleted] = useState(0)
  const [currentSubQuestion, setCurrentSubQuestion] = useState(0) // 0 = not started, 1+ = active
  const [stepCompleted, setStepCompleted] = useState(false)
  const [showPhaseIntro, setShowPhaseIntro] = useState(true)

  // Determine overlay mode based on step position
  const isFirstStepOfPhase = stepDef.number === phase.steps[0]
  const phaseSteps = STEPS.filter(s => s.phase === phase.number)
  const nextGate = GATES.find(g => g.afterStep === phase.steps[phase.steps.length - 1])

  // Gate journey: steps 1, 9, 17 (first step of first phase in each gate)
  // Gate progress: steps 5, 13, 21 (first step of second phase in each gate)
  const gateJourneySteps = [1, 9, 17]
  const gateProgressSteps = [5, 13, 21]

  let overlayMode: OverlayMode = 'phase'
  if (gateJourneySteps.includes(stepDef.number)) overlayMode = 'gate-journey'
  else if (gateProgressSteps.includes(stepDef.number)) overlayMode = 'gate-progress'

  const currentGate = getGateForStep(stepDef.number)
  const currentGatePhases = getGatePhases(currentGate)
  const currentGateSteps = getGateSteps(currentGate)
  const consultantAllowed = TIER_FEATURES[tier as TierName]?.consultantMode ?? false
  const [selectedModel, setSelectedModel] = useState<'claude' | 'minimax'>('minimax')
  const [aiMode, setAiMode] = useState<AiMode>('coach')
  const [credits, setCredits] = useState(initialCredits)
  const supabase = createClient()

  // Use refs so the transport body function always reads the latest values
  const selectedModelRef = useRef(selectedModel)
  selectedModelRef.current = selectedModel
  const aiModeRef = useRef(aiMode)
  aiModeRef.current = aiMode

  // Create transport once — body is a function so it reads current values from refs
  const [transport] = useState(() => new DefaultChatTransport({
    api: '/api/chat',
    body: () => ({
      projectId: project.id,
      stepNumber: stepDef.number,
      model: selectedModelRef.current,
      mode: aiModeRef.current,
    }),
  }))

  const { messages, status, sendMessage } = useChat({
    transport,
    messages: initialMessages.map((m, i) => ({
      id: String(i),
      role: m.role as 'user' | 'assistant',
      parts: [{ type: 'text' as const, text: m.content }],
    })),
    onFinish: async ({ message }) => {
      const content = getMessageText(message)
      const { structuredData } = parseStructuredOutput(content)

      if (structuredData) {
        // Merge keywords (preserve user confirmations)
        if (structuredData.consensus_keywords) {
          setKeywords(prev => mergeKeywords(prev, structuredData.consensus_keywords))
        }

        // Track sub-question progress
        setCurrentSubQuestion(structuredData.sub_question_index)
        if (structuredData.sub_question_completed) {
          setSubQuestionsCompleted(prev =>
            Math.max(prev, structuredData.sub_question_index)
          )
        }

        // Step completion (UI state regardless of demo/real)
        if (structuredData.step_completed) {
          setStepCompleted(true)
          const gate = (isExpert ? getExpertGateAfterStep : getGateAfterStep)(stepDef.number)
          if (gate) {
            toast.success(`恭喜完成阶段探索！`, {
              description: `${gate.nameZh}已解锁 — 准备进行 Gate ${gate.number} 审查`,
              duration: 8000,
              action: {
                label: '前往 Gate',
                onClick: () => router.push(`/project/${project.id}`),
              },
            })
          } else {
            toast.success(`第${String(stepDef.number).padStart(2, '0')}步已完成！`, {
              description: '继续下一步',
              action: {
                label: '下一步',
                onClick: () => router.push(`/project/${project.id}/step/${stepDef.number + 1}`),
              },
            })
          }
        }

        // Persist to Supabase (skip in demo mode)
        if (stepResultId && !isClientDemo) {
          const allMessages = [...messages, message].map(m => ({
            role: m.role,
            content: getMessageText(m),
            timestamp: new Date().toISOString(),
          }))

          // Upsert conversation log
          const { data: existing } = await supabase
            .from('conversation_logs')
            .select('id')
            .eq('step_result_id', stepResultId)
            .single()

          if (existing) {
            await supabase
              .from('conversation_logs')
              .update({ messages: allMessages, model: selectedModelRef.current })
              .eq('id', existing.id)
          } else {
            await supabase
              .from('conversation_logs')
              .insert({
                step_result_id: stepResultId,
                messages: allMessages,
                model: selectedModelRef.current,
              })
          }

          // Update consensus keywords
          if (structuredData.consensus_keywords) {
            await supabase
              .from('step_results')
              .update({ consensus_keywords: structuredData.consensus_keywords })
              .eq('id', stepResultId)
          }

          // Step completion DB updates
          if (structuredData.step_completed) {
            await supabase
              .from('step_results')
              .update({ status: 'done', completed_at: new Date().toISOString() })
              .eq('id', stepResultId)

            // Advance project
            if (stepDef.number === project.current_step) {
              await supabase
                .from('projects')
                .update({ current_step: stepDef.number + 1 })
                .eq('id', project.id)
            }

            // Check if this step triggers a Gate
            const gate = (isExpert ? getExpertGateAfterStep : getGateAfterStep)(stepDef.number)
            if (gate) {
              await supabase
                .from('gate_decisions')
                .update({ status: 'ready' })
                .eq('project_id', project.id)
                .eq('gate_number', gate.number)
            }
          }
        }
      } else {
        // No structured data — still save conversation (skip in demo mode)
        if (stepResultId && !isClientDemo) {
          const allMessages = [...messages, message].map(m => ({
            role: m.role,
            content: getMessageText(m),
            timestamp: new Date().toISOString(),
          }))
          const { data: existing } = await supabase
            .from('conversation_logs')
            .select('id')
            .eq('step_result_id', stepResultId)
            .single()
          if (existing) {
            await supabase
              .from('conversation_logs')
              .update({ messages: allMessages })
              .eq('id', existing.id)
          } else {
            await supabase
              .from('conversation_logs')
              .insert({ step_result_id: stepResultId, messages: allMessages, model: selectedModelRef.current })
          }
        }
      }
    },
    onError: (error) => {
      if (error.message.includes('402')) {
        toast.error('积分不足', { description: '请升级套餐或切换到 MiniMax 模型' })
      } else if (error.message.includes('403')) {
        toast.error('步骤锁定', { description: '当前套餐无法访问此步骤' })
      } else {
        toast.error('对话出错', { description: error.message })
      }
    },
  })

  // Auto-start: when entering a new step with no history, auto-send "开始" to trigger AI opening
  const autoStarted = useRef(false)
  useEffect(() => {
    if (
      !autoStarted.current &&
      initialMessages.length === 0 &&
      messages.length === 0 &&
      status === 'ready'
    ) {
      autoStarted.current = true
      sendMessage({ text: '开始' })
    }
  }, [initialMessages.length, messages.length, status, sendMessage])

  const isLoading = status === 'submitted' || status === 'streaming'

  const handleSend = useCallback((content: string) => {
    sendMessage({ text: content })
  }, [sendMessage])

  const handleToggleKeyword = useCallback(async (index: number) => {
    setKeywords(prev => {
      const updated = prev.map((kw, i) =>
        i === index ? { ...kw, confirmed: !kw.confirmed } : kw
      )
      // Sync to Supabase (skip in demo mode)
      if (stepResultId && !isClientDemo) {
        supabase
          .from('step_results')
          .update({ consensus_keywords: updated })
          .eq('id', stepResultId)
      }
      return updated
    })
  }, [stepResultId, supabase])

  return (
    <>
    {!isExpert && isFirstStepOfPhase && showPhaseIntro && (
      overlayMode === 'gate-journey' ? (
        <PhaseIntroOverlay
          mode="gate-journey"
          gate={currentGate}
          phases={currentGatePhases}
          gateSteps={currentGateSteps}
          projectId={project.id}
          onDismiss={() => setShowPhaseIntro(false)}
        />
      ) : overlayMode === 'gate-progress' ? (
        <PhaseIntroOverlay
          mode="gate-progress"
          gate={currentGate}
          phases={currentGatePhases}
          gateSteps={currentGateSteps}
          projectId={project.id}
          onDismiss={() => setShowPhaseIntro(false)}
        />
      ) : (
        <PhaseIntroOverlay
          mode="phase"
          phase={phase}
          steps={phaseSteps}
          nextGate={nextGate}
          projectId={project.id}
          onDismiss={() => setShowPhaseIntro(false)}
        />
      )
    )}
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-4 py-3 shrink-0">
        <Link href={`/project/${project.id}`}>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="text-xs shrink-0"
              style={{ borderColor: phase.color, color: phase.color }}
            >
              P{phase.number}
            </Badge>
            <h1 className="text-sm font-semibold truncate">
              第{String(stepDef.number).padStart(2, '0')}步 · {stepDef.nameZh}
            </h1>
            {mode === 'expert' && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/50 text-amber-500 shrink-0">
                快车道
              </Badge>
            )}
            {stepDef.framework && (
              <Badge variant="outline" className="text-xs shrink-0">
                {stepDef.framework}
              </Badge>
            )}
            {stepCompleted && (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {project.name} — {stepDef.objectiveZh}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {/* AI Mode toggle */}
          <div className="flex items-center rounded-lg border bg-card p-0.5">
            <button
              onClick={() => setAiMode('coach')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-colors ${
                aiMode === 'coach' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <MessageCircle className="h-3 w-3" />
              教练
            </button>
            <button
              onClick={() => consultantAllowed && setAiMode('consultant')}
              disabled={!consultantAllowed}
              title={!consultantAllowed ? '升级至旗舰版解锁顾问模式' : undefined}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-colors ${
                aiMode === 'consultant' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              } ${!consultantAllowed ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              <Lightbulb className="h-3 w-3" />
              顾问
            </button>
          </div>
          <ModelSelector value={selectedModel} onChange={setSelectedModel} credits={credits} tier={tier} />
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Zap className="h-3.5 w-3.5" />
            <span>{credits}</span>
          </div>
        </div>
      </div>

      {/* Step completion celebration */}
      {stepCompleted && (
        <div className="mx-4 mt-2 animate-in fade-in slide-in-from-top-2 duration-500">
          <Card className="border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-primary/5">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/15 shrink-0">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-emerald-500">
                  第{String(stepDef.number).padStart(2, '0')}步已完成
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {keywords.filter(k => k.confirmed).length > 0
                    ? `已提取 ${keywords.filter(k => k.confirmed).length} 个核心共识`
                    : '对话已完成，可继续追问或进入下一步'}
                </p>
              </div>
              {(() => {
                const gate = (isExpert ? getExpertGateAfterStep : getGateAfterStep)(stepDef.number)
                if (gate) {
                  return (
                    <Link href={`/project/${project.id}`}>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 shrink-0">
                        <Trophy className="h-3.5 w-3.5 mr-1.5" />
                        进入 Gate {gate.number}
                      </Button>
                    </Link>
                  )
                }
                return (
                  <Link href={`/project/${project.id}/step/${stepDef.number + 1}`}>
                    <Button size="sm" className="shrink-0">
                      下一步
                      <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                )
              })()}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Body: Chat + Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col flex-1">
          <ChatPanel messages={messages} isLoading={isLoading} cotVisible={TIER_FEATURES[tier as TierName]?.cotVisible ?? false} />
          <ChatInput
            onSubmit={handleSend}
            isLoading={isLoading}
            placeholder={stepCompleted ? '步骤已完成，可继续追问...' : '输入你的想法...'}
            suggestions={messages.length === 0 ? STEP_SUGGESTIONS[stepDef.number] : undefined}
          />
        </div>
        <ConsensusSidebar
          step={stepDef}
          keywords={keywords}
          subQuestionsCompleted={subQuestionsCompleted}
          currentSubQuestion={currentSubQuestion}
          onToggleKeyword={handleToggleKeyword}
          previousInsights={previousInsights}
        />
      </div>
    </div>
    </>
  )
}
