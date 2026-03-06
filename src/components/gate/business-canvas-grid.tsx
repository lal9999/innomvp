'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Grid3X3, DollarSign } from 'lucide-react'

type BusinessCanvasData = {
  customerSegments: string[]
  valueProposition: string
  channels: string[]
  customerRelationships: string[]
  revenueStreams: string[]
  keyResources: string[]
  keyActivities: string[]
  keyPartners: string[]
  costStructure: string[]
  unitEconomics: {
    cac: string
    ltv: string
    margin: string
    paybackPeriod: string
  }
}

function CanvasCell({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div className="rounded-lg border p-2.5 h-full">
      <p className="text-[10px] font-medium mb-1.5" style={{ color }}>{title}</p>
      <div className="space-y-0.5">
        {items.map((item, i) => (
          <p key={i} className="text-xs">{item}</p>
        ))}
        {items.length === 0 && <p className="text-xs text-muted-foreground">--</p>}
      </div>
    </div>
  )
}

export function BusinessCanvasGrid({ data }: { data: BusinessCanvasData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Grid3X3 className="h-4 w-4 text-primary" />
          商业画布
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* BMC 9-grid */}
        <div className="grid grid-cols-5 gap-2">
          {/* Row 1: Partners | Activities | Value Prop | Relationships | Segments */}
          <CanvasCell title="合作伙伴" items={data.keyPartners} color="#38BDF8" />
          <CanvasCell title="关键活动" items={data.keyActivities} color="#2DD4BF" />
          <div className="row-span-2">
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-2.5 h-full">
              <p className="text-[10px] font-medium text-primary mb-1.5">价值主张</p>
              <p className="text-xs font-medium">{data.valueProposition}</p>
            </div>
          </div>
          <CanvasCell title="客户关系" items={data.customerRelationships} color="#FBBF24" />
          <CanvasCell title="客户细分" items={data.customerSegments} color="#FB923C" />

          {/* Row 2: (cont.) | Resources | (VP spans) | Channels | (cont.) */}
          <div /> {/* Partners spans visually */}
          <CanvasCell title="核心资源" items={data.keyResources} color="#34D399" />
          {/* VP already spans */}
          <CanvasCell title="渠道" items={data.channels} color="#A78BFA" />
          <div /> {/* Segments spans visually */}

          {/* Row 3: Cost structure (span 2) | | Revenue streams (span 2) */}
          <div className="col-span-2">
            <CanvasCell title="成本结构" items={data.costStructure} color="#F87171" />
          </div>
          <div /> {/* center spacer */}
          <div className="col-span-2">
            <CanvasCell title="收入来源" items={data.revenueStreams} color="#4ADE80" />
          </div>
        </div>

        {/* Unit Economics */}
        <div>
          <p className="text-sm font-semibold mb-2 flex items-center gap-1">
            <DollarSign className="h-4 w-4 text-primary" />
            单元经济学
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'CAC (获客成本)', value: data.unitEconomics.cac },
              { label: 'LTV (终身价值)', value: data.unitEconomics.ltv },
              { label: '毛利率', value: data.unitEconomics.margin },
              { label: '回本周期', value: data.unitEconomics.paybackPeriod },
            ].map((m, i) => (
              <div key={i} className="rounded-lg border p-2.5 text-center">
                <p className="text-sm font-bold text-primary">{m.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
