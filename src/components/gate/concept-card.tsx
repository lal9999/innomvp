'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Lightbulb, Users, AlertTriangle, Wrench, Zap, Quote } from 'lucide-react'

type ConceptData = {
  oneLiner: string
  targetUser: string
  corePain: string
  solution: string
  differentiation: string
  analogy: string
}

export function ConceptCard({ data }: { data: ConceptData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">概念卡片</CardTitle>
      </CardHeader>
      <CardContent>
        {/* One-liner highlight */}
        <div className="rounded-lg bg-primary/10 border border-primary/20 p-4 mb-4 text-center">
          <Quote className="h-5 w-5 text-primary mx-auto mb-2" />
          <p className="text-lg font-semibold text-primary">{data.oneLiner}</p>
        </div>

        {/* Detail grid */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-lg border p-3">
            <Users className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">目标用户</p>
              <p className="text-sm">{data.targetUser}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border p-3">
            <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">核心痛点</p>
              <p className="text-sm">{data.corePain}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border p-3">
            <Wrench className="h-4 w-4 text-teal-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">解决方案</p>
              <p className="text-sm">{data.solution}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border p-3">
            <Zap className="h-4 w-4 text-cyan-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">差异化优势</p>
              <p className="text-sm">{data.differentiation}</p>
            </div>
          </div>
        </div>

        {/* Analogy */}
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border p-3">
          <Lightbulb className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">类比</p>
            <p className="text-sm">{data.analogy}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
