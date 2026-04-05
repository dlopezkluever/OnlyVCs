import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const statusConfig = {
  pending: { label: 'Pending', className: 'bg-gold/15 text-gold border-gold/30' },
  accepted: { label: 'Accepted', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  declined: { label: 'Declined', className: 'bg-rose/15 text-rose border-rose/30' },
} as const

export function OfferStatusBadge({ status }: { status: 'pending' | 'accepted' | 'declined' }) {
  const config = statusConfig[status]

  return (
    <Badge variant="outline" className={cn(config.className)}>
      {config.label}
    </Badge>
  )
}
