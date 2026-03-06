'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Plus, Minus, Check, Milestone } from 'lucide-react'

type IterationPrdData = {
  version: string
  pivotDecision: 'persevere' | 'pivot'
  pivotReason?: string
  updatedOneLiner: string
  updatedScope: {
    keep: string[]
    add: string[]
    remove: string[]
  }
  nextMilestones: Array<{
    milestone: string
    deadline: string
    owner: string
  }>
}

export function IterationPrd({ data }: { data: IterationPrdData }) {
  const isPivot = data.pivotDecision === 'pivot'

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          迭代 PRD
          <Badge variant="outline" className="text-[10px] ml-1">{data.version}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Pivot/Persevere badge */}
        <div className={`rounded-lg p-3 flex items-start gap-3 ${
          isPivot
            ? 'bg-amber-500/10 border border-amber-500/20'
            : 'bg-emerald-500/10 border border-emerald-500/20'
        }`}>
          <Badge className={`shrink-0 ${
            isPivot ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
          }`}>
            {isPivot ? 'PIVOT' : 'PERSEVERE'}
          </Badge>
          <div>
            <p className="text-sm font-semibold">{data.updatedOneLiner}</p>
            {data.pivotReason && (
              <p className="text-xs text-muted-foreground mt-1">{data.pivotReason}</p>
            )}
          </div>
        </div>

        {/* Scope changes */}
        <div>
          <p className="text-sm font-semibold mb-2">范围变更</p>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="rounded-lg border p-3">
              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <Check className="h-3 w-3 text-emerald-400" /> 保留
              </p>
              <div className="space-y-1">
                {data.updatedScope.keep.map((item, i) => (
                  <p key={i} className="text-xs">{item}</p>
                ))}
              </div>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <Plus className="h-3 w-3 text-teal-400" /> 新增
              </p>
              <div className="space-y-1">
                {data.updatedScope.add.map((item, i) => (
                  <p key={i} className="text-xs text-teal-400">{item}</p>
                ))}
                {data.updatedScope.add.length === 0 && (
                  <p className="text-xs text-muted-foreground">--</p>
                )}
              </div>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <Minus className="h-3 w-3 text-red-400" /> 删除
              </p>
              <div className="space-y-1">
                {data.updatedScope.remove.map((item, i) => (
                  <p key={i} className="text-xs text-red-400 line-through">{item}</p>
                ))}
                {data.updatedScope.remove.length === 0 && (
                  <p className="text-xs text-muted-foreground">--</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Milestones timeline */}
        <div>
          <p className="text-sm font-semibold mb-2 flex items-center gap-1">
            <Milestone className="h-4 w-4" /> 里程碑
          </p>
          <div className="relative space-y-2">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />
            {data.nextMilestones.map((m, i) => (
              <div key={i} className="relative pl-6">
                <div className="absolute left-0.5 top-1.5 w-3 h-3 rounded-full bg-primary/80 border-2 border-primary" />
                <div className="rounded-lg border p-2.5">
                  <p className="text-xs font-medium">{m.milestone}</p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-[10px] text-muted-foreground">{m.deadline}</span>
                    <span className="text-[10px] text-primary">{m.owner}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
