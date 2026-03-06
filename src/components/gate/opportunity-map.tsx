'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type OpportunityData = {
  title: string
  axes: { x: string; y: string }
  opportunities: Array<{
    name: string
    x: number
    y: number
    size: 'small' | 'medium' | 'large'
    description: string
  }>
}

const sizeMap = { small: 28, medium: 40, large: 52 }

export function OpportunityMap({ data }: { data: OpportunityData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{data.title || '机会全景图'}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-full aspect-square max-w-[560px] mx-auto bg-muted/30 rounded-lg border overflow-hidden">
          {/* Axes labels */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
            {data.axes.x} &rarr;
          </div>
          <div className="absolute left-2 top-1/2 -translate-y-1/2 -rotate-90 text-xs text-muted-foreground whitespace-nowrap">
            {data.axes.y} &rarr;
          </div>

          {/* Grid lines */}
          <div className="absolute inset-0">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border/40" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-border/40" />
          </div>

          {/* Opportunity bubbles */}
          {data.opportunities.map((opp, i) => {
            const size = sizeMap[opp.size]
            const colors = [
              'bg-emerald-500/70 border-emerald-400',
              'bg-teal-500/70 border-teal-400',
              'bg-cyan-500/70 border-cyan-400',
              'bg-green-500/70 border-green-400',
              'bg-sky-500/70 border-sky-400',
            ]
            return (
              <div
                key={i}
                className={`absolute rounded-full border flex items-center justify-center text-center transition-transform hover:scale-110 cursor-default ${colors[i % colors.length]}`}
                style={{
                  width: size,
                  height: size,
                  left: `calc(${opp.x}% - ${size / 2}px)`,
                  bottom: `calc(${opp.y}% - ${size / 2}px)`,
                }}
                title={opp.description}
              >
                <span className="text-[9px] leading-tight font-medium text-white px-0.5">
                  {opp.name.length > 6 ? opp.name.slice(0, 6) + '..' : opp.name}
                </span>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {data.opportunities.map((opp, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
              <div>
                <span className="font-medium">{opp.name}</span>
                <span className="text-muted-foreground"> -- {opp.description}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
