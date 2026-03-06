'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type ValueCanvasData = {
  customerJobs: string[]
  pains: string[]
  gains: string[]
  products: string[]
  painRelievers: string[]
  gainCreators: string[]
}

function CanvasSection({
  title,
  items,
  color,
}: {
  title: string
  items: string[]
  color: string
}) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs font-medium mb-2" style={{ color }}>{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <Badge
            key={i}
            variant="outline"
            className="text-xs"
            style={{ borderColor: color + '40', color }}
          >
            {item}
          </Badge>
        ))}
        {items.length === 0 && (
          <span className="text-xs text-muted-foreground">--</span>
        )}
      </div>
    </div>
  )
}

export function ValueCanvas({ data }: { data: ValueCanvasData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">价值主张画布 (VPC)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {/* Customer side */}
          <div className="space-y-3">
            <p className="text-sm font-semibold text-amber-400">用户侧</p>
            <CanvasSection
              title="Customer Jobs"
              items={data.customerJobs}
              color="#FBBF24"
            />
            <CanvasSection
              title="Pains"
              items={data.pains}
              color="#F87171"
            />
            <CanvasSection
              title="Gains"
              items={data.gains}
              color="#34D399"
            />
          </div>

          {/* Product side */}
          <div className="space-y-3">
            <p className="text-sm font-semibold text-teal-400">产品侧</p>
            <CanvasSection
              title="Products & Services"
              items={data.products}
              color="#2DD4BF"
            />
            <CanvasSection
              title="Pain Relievers"
              items={data.painRelievers}
              color="#38BDF8"
            />
            <CanvasSection
              title="Gain Creators"
              items={data.gainCreators}
              color="#4ADE80"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
