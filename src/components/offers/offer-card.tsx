import { motion } from 'framer-motion'

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { OfferStatusBadge } from '@/components/offers/offer-status-badge'
import { DEAL_TYPE_CONFIG } from '@/components/offers/deal-type-tile'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { OfferWithVc, OfferWithFounder } from '@/hooks/use-offers'

interface OfferCardProps {
  offer: OfferWithVc | OfferWithFounder
  role: 'founder' | 'vc'
  onClick: () => void
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function OfferCard({ offer, role, onClick }: OfferCardProps) {
  const isFounder = role === 'founder'
  const vc = isFounder ? (offer as OfferWithVc).vc_profiles : null
  const founder = !isFounder ? (offer as OfferWithFounder).founder_profiles : null

  const name = isFounder ? vc?.fund_name : founder?.startup_name
  const displayName = isFounder
    ? vc?.profiles?.display_name
    : founder?.profiles?.display_name
  const avatarUrl = isFounder
    ? vc?.profiles?.avatar_url
    : founder?.profiles?.avatar_url

  const dealConfig = DEAL_TYPE_CONFIG.find((d) => d.value === offer.deal_type)
  const DealIcon = dealConfig?.icon

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'flex w-full items-center gap-4 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:bg-surface-hover',
        !isFounder && offer.status === 'declined' && 'opacity-50',
      )}
    >
      {/* Avatar */}
      <Avatar size="lg">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={name ?? ''} />}
        <AvatarFallback>{(name ?? '?')[0]}</AvatarFallback>
      </Avatar>

      {/* Center info */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-text-primary">
          {name ?? 'Unknown'}
        </span>
        {displayName && (
          <span className="truncate text-xs text-text-muted">{displayName}</span>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gold">
            {formatCurrency(offer.amount)}
          </span>
          {DealIcon && (
            <span className="flex items-center gap-1 text-xs text-text-secondary">
              <DealIcon className="h-3 w-3" />
              {dealConfig?.label}
            </span>
          )}
        </div>
      </div>

      {/* Right: status + time */}
      <div className="flex shrink-0 flex-col items-end gap-1">
        <OfferStatusBadge status={offer.status} />
        <span className="text-[10px] text-text-muted">
          {timeAgo(offer.created_at)}
        </span>
      </div>
    </motion.button>
  )
}
