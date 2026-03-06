'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, TrendingUp } from 'lucide-react'

type PmfReportData = {
  seanEllisScore: number
  pmfStage: 'pre-pmf' | 'approaching' | 'achieved' | 'exceeded'
  retentionD1: number
  retentionD7: number
  retentionD30: number
  nps: number
  topFeedbackThemes: string[]
  keyLearnings: string[]
}

const stageConfig = {
  'pre-pmf': { label: 'Pre-PMF', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
  approaching: { label: '接近 PMF', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  achieved: { label: '已达 PMF', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  exceeded: { label: '超越 PMF', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
}

export function PmfReportCard({ data }: { data: PmfReportData }) {
  const stage = stageConfig[data.pmfStage]
  const ellisPercent = Math.min(data.seanEllisScore, 100)
  const passLine = 40

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          PMF 诊断报告
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stage badge + Sean Ellis score */}
        <div className="flex gap-4 items-start">
          {/* Ring chart for Sean Ellis */}
          <div className="relative w-28 h-28 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              {/* Background circle */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor"
                className="text-muted/30" strokeWidth="8" />
              {/* Score arc */}
              <circle cx="50" cy="50" r="40" fill="none"
                stroke={ellisPercent >= passLine ? '#4ADE80' : '#F87171'}
                strokeWidth="8"
                strokeDasharray={`${(ellisPercent / 100) * 251.2} 251.2`}
                strokeLinecap="round" />
              {/* 40% threshold marker */}
              <circle cx="50" cy="50" r="40" fill="none"
                stroke="#FBBF24"
                strokeWidth="1"
                strokeDasharray={`1 ${(passLine / 100) * 251.2 - 1} 1 ${251.2 - (passLine / 100) * 251.2 - 1}`}
                opacity="0.5" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{data.seanEllisScore}%</span>
              <span className="text-[9px] text-muted-foreground">Sean Ellis</span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div className={`inline-flex rounded-lg border px-3 py-1.5 ${stage.color}`}>
              <span className="text-sm font-semibold">{stage.label}</span>
            </div>

            {/* Retention metrics */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'D1 留存', value: data.retentionD1 },
                { label: 'D7 留存', value: data.retentionD7 },
                { label: 'D30 留存', value: data.retentionD30 },
              ].map((m, i) => (
                <div key={i} className="rounded-lg border p-2 text-center">
                  <p className="text-lg font-bold">{m.value}%</p>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                </div>
              ))}
            </div>

            {/* NPS */}
            <div className="rounded-lg border p-2 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">NPS 净推荐值</span>
              <span className={`text-lg font-bold ${
                data.nps >= 50 ? 'text-emerald-400' : data.nps >= 0 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {data.nps}
              </span>
            </div>
          </div>
        </div>

        {/* Feedback themes */}
        <div>
          <p className="text-sm font-semibold mb-2">高频反馈主题</p>
          <div className="flex flex-wrap gap-1.5">
            {data.topFeedbackThemes.map((theme, i) => (
              <Badge key={i} variant="outline" className="text-xs">{theme}</Badge>
            ))}
          </div>
        </div>

        {/* Key learnings */}
        <div>
          <p className="text-sm font-semibold mb-2 flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-primary" />
            核心学习
          </p>
          <div className="space-y-1.5">
            {data.keyLearnings.map((learning, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <span className="text-primary font-mono shrink-0">{i + 1}.</span>
                <span>{learning}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
