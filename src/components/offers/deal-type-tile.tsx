import { PieChart, Coins, Repeat, Target, Shield, ArrowRightLeft } from 'lucide-react'
import { motion } from 'framer-motion'

import { cn } from '@/lib/utils'
import type { DealType } from '@/types/common.types'

const DEAL_TYPE_CONFIG: {
  value: DealType
  label: string
  description: string
  icon: typeof PieChart
}[] = [
  { value: 'equity', label: 'Equity', description: 'Buy a piece of the pie', icon: PieChart },
  { value: 'cash-equity-hybrid', label: 'Cash + Equity', description: 'Best of both worlds', icon: Coins },
  { value: 'royalty', label: 'Royalty', description: 'Revenue share deal', icon: Repeat },
  { value: 'contingent', label: 'Contingent', description: 'Pay on milestones', icon: Target },
  { value: 'safe', label: 'SAFE', description: 'Simple future equity', icon: Shield },
  { value: 'convertible', label: 'Convertible', description: 'Debt that flips', icon: ArrowRightLeft },
]

interface DealTypeTileGridProps {
  selected: DealType | null
  onSelect: (type: DealType) => void
}

export function DealTypeTileGrid({ selected, onSelect }: DealTypeTileGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {DEAL_TYPE_CONFIG.map((deal) => {
        const Icon = deal.icon
        const isSelected = selected === deal.value
        return (
          <motion.button
            key={deal.value}
            type="button"
            onClick={() => onSelect(deal.value)}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'flex flex-col items-center gap-2 rounded-xl border-2 bg-surface p-4 text-center transition-all hover:bg-surface-hover',
              isSelected
                ? 'border-gold glow-gold'
                : 'border-border hover:border-gold/40',
            )}
          >
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full transition-colors',
                isSelected
                  ? 'bg-gold/20 text-gold'
                  : 'bg-surface-raised text-text-muted',
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
            <h4 className="text-sm font-semibold">{deal.label}</h4>
            <p className="text-xs text-text-secondary">{deal.description}</p>
          </motion.button>
        )
      })}
    </div>
  )
}

export { DEAL_TYPE_CONFIG }
