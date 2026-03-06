'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Circle, Sparkles, History } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { StepDef } from '@/config/steps'

export type ConsensusKeyword = {
  text: string
  confirmed: boolean
  source: 'ai' | 'user'
}

export type PreviousStepInsight = {
  stepNumber: number
  nameZh: string
  keywords: string[]
}

export function ConsensusSidebar({
  step,
  keywords,
  subQuestionsCompleted,
  onToggleKeyword,
  previousInsights,
}: {
  step: StepDef
  keywords: ConsensusKeyword[]
  subQuestionsCompleted: number
  onToggleKeyword?: (index: number) => void
  previousInsights?: PreviousStepInsight[]
}) {
  const progress = Math.min(subQuestionsCompleted / step.subQuestions, 1)
  const confirmedCount = keywords.filter(k => k.confirmed).length

  return (
    <div className="w-72 border-l bg-card/50 p-4 space-y-4 overflow-y-auto hidden lg:block">
      {/* Step info */}
      <div>
        <p className="text-xs text-muted-foreground">
          第{String(step.number).padStart(2, '0')}步
        </p>
        <h3 className="text-sm font-semibold mt-0.5">{step.nameZh}</h3>
        <p className="text-xs text-muted-foreground mt-1">{step.objectiveZh}</p>
        {step.framework && (
          <Badge variant="outline" className="mt-2 text-xs">
            {step.framework}
          </Badge>
        )}
      </div>

      {/* Progress */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium">对话进度</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {subQuestionsCompleted}/{step.subQuestions}
            </span>
          </div>
          <div className="flex gap-1.5 mt-2">
            {Array.from({ length: step.subQuestions }, (_, i) => (
              <div
                key={i}
                className={cn(
                  'h-1.5 flex-1 rounded-full',
                  i < subQuestionsCompleted ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Consensus keywords */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            共识关键词
            {confirmedCount > 0 && (
              <Badge variant="secondary" className="text-[10px] ml-auto">
                {confirmedCount} 已确认
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {keywords.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              AI 教练会在对话中提取关键共识...
            </p>
          ) : (
            <div className="space-y-1.5">
              {keywords.map((kw, i) => (
                <button
                  key={i}
                  onClick={() => onToggleKeyword?.(i)}
                  className={cn(
                    'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-xs text-left transition-colors hover:bg-accent',
                    kw.confirmed && 'bg-primary/5'
                  )}
                >
                  {kw.confirmed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                  <span className={cn(!kw.confirmed && 'text-muted-foreground')}>
                    {kw.text}
                  </span>
                  {kw.source === 'ai' && (
                    <Badge variant="outline" className="text-[9px] px-1 py-0 ml-auto shrink-0">
                      AI
                    </Badge>
                  )}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Previous step insights */}
      {previousInsights && previousInsights.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium flex items-center gap-1.5">
              <History className="h-3.5 w-3.5" />
              前置步骤成果
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {previousInsights.slice(-3).map(insight => (
                <div key={insight.stepNumber} className="text-xs">
                  <p className="text-muted-foreground">
                    第{String(insight.stepNumber).padStart(2, '0')}步 {insight.nameZh}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {insight.keywords.slice(0, 3).map((kw, i) => (
                      <Badge key={i} variant="outline" className="text-[9px] px-1.5 py-0">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
