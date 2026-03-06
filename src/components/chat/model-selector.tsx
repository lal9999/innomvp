'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CREDIT_COSTS } from '@/config/steps'
import { Sparkles, Zap } from 'lucide-react'

const MODELS = [
  {
    id: 'minimax' as const,
    name: 'MiniMax',
    description: '快速响应',
    cost: CREDIT_COSTS.minimax,
    icon: Zap,
  },
  {
    id: 'claude' as const,
    name: 'Claude',
    description: '深度分析',
    cost: CREDIT_COSTS.claude,
    icon: Sparkles,
  },
] as const

export function ModelSelector({
  value,
  onChange,
  credits,
}: {
  value: 'claude' | 'minimax'
  onChange: (model: 'claude' | 'minimax') => void
  credits: number
}) {
  return (
    <div className="flex items-center gap-1.5">
      {MODELS.map(model => {
        const isActive = value === model.id
        const canAfford = credits >= model.cost
        return (
          <Button
            key={model.id}
            variant="ghost"
            size="sm"
            disabled={!canAfford}
            onClick={() => onChange(model.id)}
            className={cn(
              'h-7 px-2 text-xs gap-1',
              isActive && 'bg-primary/10 text-primary',
              !canAfford && 'opacity-40',
            )}
          >
            <model.icon className="h-3 w-3" />
            {model.name}
            <Badge variant="outline" className="text-[9px] px-1 py-0 ml-0.5">
              {model.cost}
            </Badge>
          </Button>
        )
      })}
    </div>
  )
}
