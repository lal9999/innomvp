'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, Zap } from 'lucide-react'

type GrowthFlywheelData = {
  engineType: 'paid' | 'viral' | 'sticky' | 'content'
  loop: Array<{
    step: string
    metric: string
    target: string
  }>
  leveragePoint: string
  experiments: Array<{
    name: string
    iceScore: number
    description: string
  }>
}

const engineConfig = {
  paid: { label: '付费引擎', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  viral: { label: '病毒引擎', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
  sticky: { label: '粘性引擎', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  content: { label: '内容引擎', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
}

export function GrowthFlywheelDiagram({ data }: { data: GrowthFlywheelData }) {
  const engine = engineConfig[data.engineType]
  const loopCount = data.loop.length
  const sortedExperiments = [...data.experiments].sort((a, b) => b.iceScore - a.iceScore)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-primary" />
          增长飞轮
        </CardTitle>
        <Badge variant="outline" className={`text-xs w-fit ${engine.color}`}>
          {engine.label}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Flywheel circular diagram */}
        <div className="relative w-full max-w-[400px] mx-auto aspect-square">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            {/* Center circle */}
            <circle cx="200" cy="200" r="50" fill="none" stroke="currentColor"
              className="text-primary/20" strokeWidth="2" />
            <text x="200" y="195" textAnchor="middle" className="fill-primary text-[11px] font-semibold">
              增长
            </text>
            <text x="200" y="212" textAnchor="middle" className="fill-primary text-[11px] font-semibold">
              飞轮
            </text>

            {/* Loop steps around circle */}
            {data.loop.map((item, i) => {
              const angle = (i / loopCount) * 2 * Math.PI - Math.PI / 2
              const nodeR = 140
              const cx = 200 + nodeR * Math.cos(angle)
              const cy = 200 + nodeR * Math.sin(angle)

              // Arrow to next node
              const nextAngle = ((i + 1) / loopCount) * 2 * Math.PI - Math.PI / 2
              const midAngle = (angle + nextAngle + (nextAngle < angle ? 2 * Math.PI : 0)) / 2
              const arrowR = 115
              const ax = 200 + arrowR * Math.cos(midAngle)
              const ay = 200 + arrowR * Math.sin(midAngle)

              return (
                <g key={i}>
                  {/* Node background */}
                  <rect x={cx - 55} y={cy - 25} width="110" height="50" rx="8"
                    className="fill-muted/50 stroke-border" strokeWidth="1" />
                  {/* Step name */}
                  <text x={cx} y={cy - 5} textAnchor="middle" className="fill-foreground text-[10px] font-medium">
                    {item.step.length > 14 ? item.step.slice(0, 14) + '..' : item.step}
                  </text>
                  {/* Metric */}
                  <text x={cx} y={cy + 10} textAnchor="middle" className="fill-muted-foreground text-[8px]">
                    {item.metric}: {item.target}
                  </text>
                  {/* Arrow */}
                  <text x={ax} y={ay + 4} textAnchor="middle" className="fill-primary text-[14px]">
                    &#x279C;
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Leverage point */}
        <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 flex items-start gap-2">
          <Zap className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-medium text-amber-400">杠杆点</p>
            <p className="text-sm mt-0.5">{data.leveragePoint}</p>
          </div>
        </div>

        {/* Growth experiments (ICE ranking) */}
        <div>
          <p className="text-sm font-semibold mb-2">增长实验 (ICE 排名)</p>
          <div className="space-y-2">
            {sortedExperiments.map((exp, i) => (
              <div key={i} className="rounded-lg border p-3 flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold ${
                  i === 0 ? 'bg-emerald-500/20 text-emerald-400' :
                  i === 1 ? 'bg-teal-500/20 text-teal-400' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {exp.iceScore}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium">{exp.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{exp.description}</p>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0">
                  ICE {exp.iceScore}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
