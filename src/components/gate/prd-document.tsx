'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Target, AlertTriangle, CheckCircle2 } from 'lucide-react'

type PrdData = {
  productName: string
  oneLiner: string
  targetUser: string
  problemStatement: string
  proposedSolution: string
  mvpScope: {
    mustHave: string[]
    shouldHave: string[]
    wontHave: string[]
  }
  successMetrics: Array<{ metric: string; target: string; timeframe: string }>
  risks: Array<{ risk: string; mitigation: string }>
}

export function PrdDocument({ data }: { data: PrdData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          PRD: {data.productName}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* One-liner */}
        <div className="rounded-lg bg-primary/10 border border-primary/20 p-3 text-center">
          <p className="text-base font-semibold text-primary">{data.oneLiner}</p>
        </div>

        {/* Core info */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground mb-1">目标用户</p>
            <p className="text-sm">{data.targetUser}</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground mb-1">问题陈述</p>
            <p className="text-sm">{data.problemStatement}</p>
          </div>
        </div>
        <div className="rounded-lg border p-3">
          <p className="text-xs text-muted-foreground mb-1">解决方案</p>
          <p className="text-sm">{data.proposedSolution}</p>
        </div>

        {/* MVP Scope - MoSCoW */}
        <div>
          <p className="text-sm font-semibold mb-2">MVP 范围 (MoSCoW)</p>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="rounded-lg border p-3">
              <p className="text-xs font-medium text-emerald-400 mb-2">Must Have</p>
              <div className="space-y-1">
                {data.mvpScope.mustHave.map((item, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                    <span className="text-xs">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs font-medium text-amber-400 mb-2">Should Have</p>
              <div className="space-y-1">
                {data.mvpScope.shouldHave.map((item, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <Target className="h-3 w-3 text-amber-400 mt-0.5 shrink-0" />
                    <span className="text-xs">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs font-medium text-red-400 mb-2">Won&apos;t Have</p>
              <div className="space-y-1">
                {data.mvpScope.wontHave.map((item, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className="text-xs text-muted-foreground" key={i}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Success Metrics */}
        <div>
          <p className="text-sm font-semibold mb-2">成功指标</p>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-2 font-medium">指标</th>
                  <th className="text-left p-2 font-medium">目标</th>
                  <th className="text-left p-2 font-medium">时间</th>
                </tr>
              </thead>
              <tbody>
                {data.successMetrics.map((m, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="p-2">{m.metric}</td>
                    <td className="p-2 text-emerald-400">{m.target}</td>
                    <td className="p-2 text-muted-foreground">{m.timeframe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risks */}
        <div>
          <p className="text-sm font-semibold mb-2">风险与应对</p>
          <div className="space-y-2">
            {data.risks.map((r, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg border p-3">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-medium">{r.risk}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{r.mitigation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
