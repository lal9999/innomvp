'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LayoutGrid, ArrowRight } from 'lucide-react'

type SiteMapData = {
  pages: Array<{
    name: string
    path: string
    description: string
    children?: string[]
  }>
  coreFlow: string[]
}

export function SiteMapTree({ data }: { data: SiteMapData }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <LayoutGrid className="h-4 w-4 text-primary" />
          信息架构
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Core flow */}
        <div className="rounded-lg bg-primary/5 border border-primary/20 p-3">
          <p className="text-xs font-medium text-primary mb-2">核心流程</p>
          <div className="flex flex-wrap items-center gap-1">
            {data.coreFlow.map((step, i) => (
              <span key={i} className="flex items-center gap-1">
                <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                  {step}
                </Badge>
                {i < data.coreFlow.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-primary/50" />
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Page tree */}
        <div className="space-y-2">
          {data.pages.map((page, i) => {
            const isInFlow = data.coreFlow.some(f =>
              f.toLowerCase().includes(page.name.toLowerCase()) ||
              page.name.toLowerCase().includes(f.toLowerCase())
            )
            return (
              <div
                key={i}
                className={`rounded-lg border p-3 ${isInFlow ? 'border-primary/30 bg-primary/5' : ''}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{page.name}</span>
                  <code className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {page.path}
                  </code>
                  {isInFlow && (
                    <Badge className="text-[9px] px-1 py-0 bg-primary/20 text-primary">
                      核心
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{page.description}</p>
                {page.children && page.children.length > 0 && (
                  <div className="mt-2 ml-3 pl-3 border-l border-border/50 space-y-1">
                    {page.children.map((child, j) => (
                      <p key={j} className="text-xs text-muted-foreground">
                        <span className="text-foreground">{child}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
