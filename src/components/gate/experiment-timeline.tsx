'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FlaskConical, Clock } from 'lucide-react'

type ExperimentPlanData = {
  hypotheses: Array<{
    hypothesis: string
    experiment: string
    metric: string
    successCriteria: string
    priority: 'P0' | 'P1' | 'P2'
  }>
  timeline: string
}

const priorityConfig = {
  P0: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'P0 紧急' },
  P1: { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', label: 'P1 重要' },
  P2: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'P2 一般' },
}

export function ExperimentTimeline({ data }: { data: ExperimentPlanData }) {
  const sorted = [...data.hypotheses].sort((a, b) => {
    const order = { P0: 0, P1: 1, P2: 2 }
    return order[a.priority] - order[b.priority]
  })

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-primary" />
          实验计划
        </CardTitle>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {data.timeline}
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-3">
          {/* Timeline line */}
          <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />

          {sorted.map((h, i) => {
            const pCfg = priorityConfig[h.priority]
            return (
              <div key={i} className="relative pl-8">
                {/* Timeline dot */}
                <div className={`absolute left-1.5 top-2 w-3 h-3 rounded-full border-2 ${
                  h.priority === 'P0' ? 'bg-red-500 border-red-400' :
                  h.priority === 'P1' ? 'bg-amber-500 border-amber-400' :
                  'bg-blue-500 border-blue-400'
                }`} />

                <div className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium flex-1">{h.hypothesis}</p>
                    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 shrink-0 ${pCfg.color}`}>
                      {pCfg.label}
                    </Badge>
                  </div>
                  <div className="grid gap-2 md:grid-cols-3">
                    <div>
                      <p className="text-[10px] text-muted-foreground">实验方法</p>
                      <p className="text-xs">{h.experiment}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">关键指标</p>
                      <p className="text-xs text-teal-400">{h.metric}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">成功标准</p>
                      <p className="text-xs text-emerald-400">{h.successCriteria}</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
