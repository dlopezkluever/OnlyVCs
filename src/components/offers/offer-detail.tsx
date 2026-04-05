import { useState } from 'react'
import { CheckCircle, XCircle, Phone, Loader2 } from 'lucide-react'

import { Modal, ModalHeader } from '@/components/ui/modal'
import { BottomSheet, BottomSheetHeader } from '@/components/ui/bottom-sheet'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { OfferStatusBadge } from '@/components/offers/offer-status-badge'
import { DEAL_TYPE_CONFIG } from '@/components/offers/deal-type-tile'
import { formatCurrency } from '@/lib/format'
import type { OfferWithVc, OfferWithFounder } from '@/hooks/use-offers'

interface OfferDetailProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  offer: OfferWithVc | OfferWithFounder | null
  role: 'founder' | 'vc'
  onAccept?: (offerId: string) => Promise<void>
  onDecline?: (offerId: string) => Promise<void>
}

export function OfferDetail({
  open,
  onOpenChange,
  offer,
  role,
  onAccept,
  onDecline,
}: OfferDetailProps) {
  if (!offer) return null

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const title = role === 'founder' ? 'The Term Sheet' : 'Your Shot'
  const handleClose = () => onOpenChange(false)

  const content = (
    <>
      {isMobile ? (
        <BottomSheetHeader title={title} onClose={handleClose} />
      ) : (
        <ModalHeader title={title} onClose={handleClose} />
      )}
      <DetailContent
        offer={offer}
        role={role}
        onAccept={onAccept}
        onDecline={onDecline}
      />
    </>
  )

  if (isMobile) {
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange}>
        {content}
      </BottomSheet>
    )
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {content}
    </Modal>
  )
}

// ── Inner content ──

function DetailContent({
  offer,
  role,
  onAccept,
  onDecline,
}: {
  offer: OfferWithVc | OfferWithFounder
  role: 'founder' | 'vc'
  onAccept?: (offerId: string) => Promise<void>
  onDecline?: (offerId: string) => Promise<void>
}) {
  const [isActioning, setIsActioning] = useState(false)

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

  async function handleAccept() {
    if (!onAccept) return
    setIsActioning(true)
    await onAccept(offer.id)
    setIsActioning(false)
  }

  async function handleDecline() {
    if (!onDecline) return
    setIsActioning(true)
    await onDecline(offer.id)
    setIsActioning(false)
  }

  // Phone number (VC view, accepted only)
  const phoneNumber =
    !isFounder && offer.status === 'accepted'
      ? founder?.phone_number ?? null
      : null

  const meetingSlots = [
    offer.meeting_slot_1,
    offer.meeting_slot_2,
    offer.meeting_slot_3,
  ].filter(Boolean) as string[]

  return (
    <div className="flex flex-col gap-4">
      {/* Profile header */}
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={name ?? ''} />}
          <AvatarFallback>{(name ?? '?')[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-semibold text-text-primary">{name ?? 'Unknown'}</span>
          {displayName && (
            <span className="text-sm text-text-muted">{displayName}</span>
          )}
        </div>
        <div className="ml-auto">
          <OfferStatusBadge status={offer.status} />
        </div>
      </div>

      {/* Phone number (VC accepted) */}
      {!isFounder && offer.status === 'accepted' && (
        <Section title="Contact">
          {phoneNumber ? (
            <div className="flex items-center gap-2 text-gold">
              <Phone className="h-4 w-4" />
              <span className="font-medium">{phoneNumber}</span>
            </div>
          ) : (
            <p className="text-sm italic text-text-muted">
              No phone on file — they're playing hard to get
            </p>
          )}
        </Section>
      )}

      {/* Investment */}
      <Section title="Investment">
        <p className="text-2xl font-bold text-gold">{formatCurrency(offer.amount)}</p>
      </Section>

      {/* Deal type */}
      <Section title="Deal Type">
        <div className="flex items-center gap-2">
          {DealIcon && <DealIcon className="h-4 w-4 text-gold" />}
          <span className="font-medium">{dealConfig?.label ?? offer.deal_type}</span>
        </div>
        <div className="mt-2 flex flex-col gap-1 text-sm text-text-secondary">
          {offer.equity_percent != null && (
            <Detail label="Equity" value={`${offer.equity_percent}%`} />
          )}
          {offer.cash_amount != null && (
            <Detail label="Cash" value={formatCurrency(offer.cash_amount)} />
          )}
          {offer.revenue_share_percent != null && (
            <Detail label="Rev Share" value={`${offer.revenue_share_percent}%`} />
          )}
          {offer.repayment_cap != null && (
            <Detail label="Repayment Cap" value={formatCurrency(offer.repayment_cap)} />
          )}
          {offer.valuation_cap != null && (
            <Detail label="Val Cap" value={formatCurrency(offer.valuation_cap)} />
          )}
          {offer.discount_rate != null && (
            <Detail label="Discount" value={`${offer.discount_rate}%`} />
          )}
          {offer.milestone_description && (
            <Detail label="Milestone" value={offer.milestone_description} />
          )}
          {offer.trigger_condition && (
            <Detail label="Trigger" value={offer.trigger_condition} />
          )}
        </div>
      </Section>

      {/* Meeting */}
      {(meetingSlots.length > 0 || offer.meeting_location) && (
        <Section title="Meeting">
          {meetingSlots.length > 0 && (
            <div className="flex flex-col gap-1 text-sm text-text-secondary">
              {meetingSlots.map((slot, i) => (
                <Detail
                  key={i}
                  label={`Slot ${i + 1}`}
                  value={new Date(slot).toLocaleString()}
                />
              ))}
            </div>
          )}
          {offer.meeting_location && (
            <Detail label="Location" value={offer.meeting_location} />
          )}
        </Section>
      )}

      {/* Personal note */}
      {offer.personal_note && (
        <Section title="The DM">
          <p className="text-sm italic text-text-secondary">
            "{offer.personal_note}"
          </p>
        </Section>
      )}

      {/* Accept / Decline (founder only, pending only) */}
      {isFounder && offer.status === 'pending' && onAccept && onDecline && (
        <div className="flex gap-3 pt-2">
          <Button
            onClick={handleAccept}
            disabled={isActioning}
            className="flex-1 bg-gold text-background hover:bg-gold/90"
          >
            {isActioning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            Accept
          </Button>
          <Button
            variant="destructive"
            onClick={handleDecline}
            disabled={isActioning}
            className="flex-1"
          >
            {isActioning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            Decline
          </Button>
        </div>
      )}
    </div>
  )
}

// ── Helpers (same pattern as step-review.tsx) ──

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface-raised p-4">
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
        {title}
      </h4>
      {children}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-text-muted">{label}</span>
      <span className="text-text-primary">{value}</span>
    </div>
  )
}
