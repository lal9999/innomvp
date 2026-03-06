'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Sparkles } from 'lucide-react'

type JourneyMapData = {
  persona: string
  stages: Array<{
    name: string
    touchpoints: string[]
    actions: string[]
    emotions: 'delighted' | 'happy' | 'neutral' | 'frustrated' | 'angry'
    painPoints: string[]
    opportunities: string[]
  }>
  momentOfTruth: string
}

const emotionConfig = {
  delighted: { emoji: '😄', color: '#4ADE80', label: '愉悦', y: 10 },
  happy: { emoji: '🙂', color: '#34D399', label: '开心', y: 30 },
  neutral: { emoji: '😐', color: '#FBBF24', label: '平静', y: 50 },
  frustrated: { emoji: '😣', color: '#FB923C', label: '焦虑', y: 70 },
  angry: { emoji: '😡', color: '#F87171', label: '沮丧', y: 90 },
}

export function JourneyMapViz({ data }: { data: JourneyMapData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          用户旅程图
        </CardTitle>
        <p className="text-xs text-muted-foreground">用户画像: {data.persona}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Emotion curve */}
        <div className="rounded-lg border p-3 bg-muted/20">
          <p className="text-xs font-medium mb-3">情绪曲线</p>
          <div className="relative h-24">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="h-px bg-border/30 w-full" />
              ))}
            </div>
            {/* Emotion dots and line */}
            <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 ${data.stages.length * 100} 100`} preserveAspectRatio="none">
              {data.stages.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth="2"
                  points={data.stages.map((s, i) => {
                    const x = (i / (data.stages.length - 1)) * (data.stages.length * 100 - 20) + 10
                    const cfg = emotionConfig[s.emotions]
                    return `${x},${cfg.y}`
                  }).join(' ')}
                />
              )}
              {data.stages.map((s, i) => {
                const cfg = emotionConfig[s.emotions]
                const x = data.stages.length === 1 ? 50 : (i / (data.stages.length - 1)) * (data.stages.length * 100 - 20) + 10
                return (
                  <circle key={i} cx={x} cy={cfg.y} r="4" fill={cfg.color} />
                )
              })}
            </svg>
            {/* Stage labels below */}
            <div className="absolute -bottom-5 left-0 right-0 flex justify-between px-1">
              {data.stages.map((s, i) => (
                <span key={i} className="text-[9px] text-muted-foreground">{s.name}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Stages detail */}
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(data.stages.length, 5)}, 1fr)` }}>
          {data.stages.map((stage, i) => {
            const cfg = emotionConfig[stage.emotions]
            return (
              <div key={i} className="rounded-lg border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{stage.name}</span>
                  <span title={cfg.label}>{cfg.emoji}</span>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground mb-1">触点</p>
                  <div className="flex flex-wrap gap-1">
                    {stage.touchpoints.map((t, j) => (
                      <Badge key={j} variant="outline" className="text-[9px] px-1 py-0">{t}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground mb-1">行为</p>
                  <div className="flex flex-wrap gap-1">
                    {stage.actions.map((a, j) => (
                      <Badge key={j} variant="secondary" className="text-[9px] px-1 py-0">{a}</Badge>
                    ))}
                  </div>
                </div>
                {stage.painPoints.length > 0 && (
                  <div>
                    <p className="text-[10px] text-red-400 mb-1">痛点</p>
                    {stage.painPoints.map((p, j) => (
                      <p key={j} className="text-[10px] text-muted-foreground">- {p}</p>
                    ))}
                  </div>
                )}
                {stage.opportunities.length > 0 && (
                  <div>
                    <p className="text-[10px] text-emerald-400 mb-1">机会</p>
                    {stage.opportunities.map((o, j) => (
                      <p key={j} className="text-[10px] text-muted-foreground">+ {o}</p>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Moment of truth */}
        <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 flex items-start gap-2">
          <Sparkles className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-medium text-amber-400">啊哈时刻 (Moment of Truth)</p>
            <p className="text-sm mt-0.5">{data.momentOfTruth}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
