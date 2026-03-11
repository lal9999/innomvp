'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { CREDIT_COSTS, TIER_FEATURES, type TierName } from '@/config/steps'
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
  tier,
}: {
  value: 'claude' | 'minimax'
  onChange: (model: 'claude' | 'minimax') => void
  credits: number
  tier: string
}) {
  const allowedModels = TIER_FEATURES[tier as TierName]?.allowedModels ?? ['minimax']

  return (
    <div className="flex items-center gap-1.5">
      {MODELS.map(model => {
        const isActive = value === model.id
        const canAfford = credits >= model.cost
        const tierAllowed = (allowedModels as readonly string[]).includes(model.id)
        const disabled = !canAfford || !tierAllowed
        return (
          <Tooltip key={model.id}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => onChange(model.id)}
                className={cn(
                  'h-7 px-2 text-xs gap-1',
                  isActive && 'bg-primary/10 text-primary',
                  disabled && 'opacity-40',
                )}
              >
                <model.icon className="h-3 w-3" />
                {model.name}
                <Badge variant="outline" className="text-[9px] px-1 py-0 ml-0.5">
                  {model.cost}
                </Badge>
              </Button>
            </TooltipTrigger>
            {!tierAllowed && (
              <TooltipContent>升级至高级版解锁 {model.name}</TooltipContent>
            )}
          </Tooltip>
        )
      })}
    </div>
  )
}
