import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { useAuthStore } from '@/stores/auth-store'
import {
  useFounderOffers,
  useVcOffers,
  acceptOffer,
  declineOffer,
} from '@/hooks/use-offers'
import { useRealtime } from '@/hooks/use-realtime'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { OfferCard } from '@/components/offers/offer-card'
import { OfferDetail } from '@/components/offers/offer-detail'
import type { OfferWithVc, OfferWithFounder } from '@/hooks/use-offers'
import type { OfferStatus } from '@/types/common.types'

export function OffersPage() {
  const role = useAuthStore((s) => s.role)
  const user = useAuthStore((s) => s.user)

  if (!user || !role) return null

  return role === 'founder' ? (
    <FounderInbox userId={user.id} />
  ) : (
    <VcSentOffers userId={user.id} />
  )
}

// ── Founder Inbox ──

function FounderInbox({ userId }: { userId: string }) {
  const { offers, isLoading, error, refetch } = useFounderOffers(userId)
  const [selectedOffer, setSelectedOffer] = useState<OfferWithVc | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Realtime: new offers + status changes
  useRealtime({
    table: 'offers',
    filter: `founder_id=eq.${userId}`,
    onPayload: () => refetch(),
  })

  // Derive counts from offers array
  const counts = {
    pending: offers.filter((o) => o.status === 'pending').length,
    accepted: offers.filter((o) => o.status === 'accepted').length,
    declined: offers.filter((o) => o.status === 'declined').length,
  }

  async function handleAccept(offerId: string) {
    const { error } = await acceptOffer(offerId)
    if (error) {
      toast.error(error)
      return
    }
    toast.success("They said yes. First base secured... now close the deal. 😏")
    setDetailOpen(false)
    setSelectedOffer(null)
    refetch()
  }

  async function handleDecline(offerId: string) {
    const { error } = await declineOffer(offerId)
    if (error) {
      toast.error(error)
      return
    }
    toast.success("Left on read. Brutal. 💀")
    setDetailOpen(false)
    setSelectedOffer(null)
    refetch()
  }

  function openDetail(offer: OfferWithVc) {
    setSelectedOffer(offer)
    setDetailOpen(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-text-muted" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <p className="text-sm text-rose">{error}</p>
        <button
          type="button"
          onClick={refetch}
          className="text-sm text-gold underline"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Offers</h1>

      <Tabs defaultValue="pending">
        <TabsList
          variant="line"
          className="w-full justify-start gap-0 overflow-x-auto bg-transparent scrollbar-hide"
        >
          {(['pending', 'accepted', 'declined'] as const).map((status) => (
            <TabsTrigger
              key={status}
              value={status}
              className="text-text-secondary data-[active]:text-gold data-[active]:after:bg-gold"
            >
              {status.charAt(0).toUpperCase() + status.slice(1)} ({counts[status]})
            </TabsTrigger>
          ))}
        </TabsList>

        {(['pending', 'accepted', 'declined'] as const).map((status) => (
          <TabsContent key={status} value={status}>
            <OfferList
              offers={offers.filter((o) => o.status === status)}
              role="founder"
              emptyMessage={emptyMessages[status]}
              onCardClick={(offer) => openDetail(offer as OfferWithVc)}
            />
          </TabsContent>
        ))}
      </Tabs>

      <OfferDetail
        open={detailOpen}
        onOpenChange={setDetailOpen}
        offer={selectedOffer}
        role="founder"
        onAccept={handleAccept}
        onDecline={handleDecline}
      />
    </div>
  )
}

// ── VC Sent Offers ──

function VcSentOffers({ userId }: { userId: string }) {
  const { offers, isLoading, error, refetch } = useVcOffers(userId)
  const [selectedOffer, setSelectedOffer] = useState<OfferWithFounder | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Realtime: status changes on sent offers
  useRealtime({
    table: 'offers',
    event: 'UPDATE',
    filter: `vc_id=eq.${userId}`,
    onPayload: () => refetch(),
  })

  function openDetail(offer: OfferWithFounder) {
    setSelectedOffer(offer)
    setDetailOpen(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-text-muted" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <p className="text-sm text-rose">{error}</p>
        <button
          type="button"
          onClick={refetch}
          className="text-sm text-gold underline"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Sent Offers</h1>

      <OfferList
        offers={offers}
        role="vc"
        emptyMessage="You haven't shot your shot yet. Feeling shy? 😏"
        onCardClick={(offer) => openDetail(offer as OfferWithFounder)}
      />

      <OfferDetail
        open={detailOpen}
        onOpenChange={setDetailOpen}
        offer={selectedOffer}
        role="vc"
      />
    </div>
  )
}

// ── Shared list renderer ──

function OfferList({
  offers,
  role,
  emptyMessage,
  onCardClick,
}: {
  offers: (OfferWithVc | OfferWithFounder)[]
  role: 'founder' | 'vc'
  emptyMessage: string
  onCardClick: (offer: OfferWithVc | OfferWithFounder) => void
}) {
  if (offers.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-text-muted">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {offers.map((offer) => (
        <OfferCard
          key={offer.id}
          offer={offer}
          role={role}
          onClick={() => onCardClick(offer)}
        />
      ))}
    </div>
  )
}

// ── Empty state copy ──

const emptyMessages: Record<OfferStatus, string> = {
  pending: 'No offers yet. Your DMs are dry. 📭',
  accepted: "No accepted offers yet. Playing hard to get? 😏",
  declined: "No declined offers. You haven't broken any hearts yet. 💔",
}
