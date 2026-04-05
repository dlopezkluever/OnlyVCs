import { useCallback, useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database.types'

type OfferRow = Database['public']['Tables']['offers']['Row']
type OfferInsert = Database['public']['Tables']['offers']['Insert']

// ── Nested profile data (display_name & avatar_url live on profiles, not role tables) ──

interface ProfileEmbed {
  display_name: string | null
  avatar_url: string | null
}

// ── Offer with joined VC profile (for founder inbox) ──

export type OfferWithVc = OfferRow & {
  vc_profiles: {
    id: string
    fund_name: string
    profiles: ProfileEmbed | null
  }
}

// ── Offer with joined founder profile (for VC sent offers) ──

export type OfferWithFounder = OfferRow & {
  founder_profiles: {
    id: string
    startup_name: string
    phone_number: string | null
    profiles: ProfileEmbed | null
  }
}

// ── Selects ──

const FOUNDER_OFFER_SELECT =
  '*, vc_profiles(id, fund_name, profiles(display_name, avatar_url))'

const VC_OFFER_SELECT =
  '*, founder_profiles(id, startup_name, phone_number, profiles(display_name, avatar_url))'

// ── useOfferCounts ──

interface OfferCounts {
  pending: number
  accepted: number
  declined: number
  isLoading: boolean
}

export function useOfferCounts(founderId: string): OfferCounts {
  const [counts, setCounts] = useState<Omit<OfferCounts, 'isLoading'>>({
    pending: 0,
    accepted: 0,
    declined: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)

      const { data, error } = await supabase
        .from('offers')
        .select('status')
        .eq('founder_id', founderId)

      if (cancelled) return

      if (error || !data) {
        setIsLoading(false)
        return
      }

      const result = { pending: 0, accepted: 0, declined: 0 }
      for (const row of data) {
        if (row.status in result) {
          result[row.status as keyof typeof result]++
        }
      }
      setCounts(result)
      setIsLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [founderId])

  return { ...counts, isLoading }
}

// ── useFounderOffers ──

export function useFounderOffers(founderId: string) {
  const [offers, setOffers] = useState<OfferWithVc[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('offers')
      .select(FOUNDER_OFFER_SELECT)
      .eq('founder_id', founderId)
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setIsLoading(false)
      return
    }

    setOffers((data ?? []) as unknown as OfferWithVc[])
    setIsLoading(false)
  }, [founderId])

  useEffect(() => {
    let cancelled = false

    async function init() {
      setIsLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('offers')
        .select(FOUNDER_OFFER_SELECT)
        .eq('founder_id', founderId)
        .order('created_at', { ascending: false })

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setIsLoading(false)
        return
      }

      setOffers((data ?? []) as unknown as OfferWithVc[])
      setIsLoading(false)
    }

    init()
    return () => {
      cancelled = true
    }
  }, [founderId])

  return { offers, isLoading, error, refetch: load }
}

// ── useVcOffers ──

export function useVcOffers(vcId: string) {
  const [offers, setOffers] = useState<OfferWithFounder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('offers')
      .select(VC_OFFER_SELECT)
      .eq('vc_id', vcId)
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setIsLoading(false)
      return
    }

    setOffers((data ?? []) as unknown as OfferWithFounder[])
    setIsLoading(false)
  }, [vcId])

  useEffect(() => {
    let cancelled = false

    async function init() {
      setIsLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('offers')
        .select(VC_OFFER_SELECT)
        .eq('vc_id', vcId)
        .order('created_at', { ascending: false })

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setIsLoading(false)
        return
      }

      setOffers((data ?? []) as unknown as OfferWithFounder[])
      setIsLoading(false)
    }

    init()
    return () => {
      cancelled = true
    }
  }, [vcId])

  return { offers, isLoading, error, refetch: load }
}

// ── createOffer ──

export async function createOffer(
  data: Omit<OfferInsert, 'id' | 'status' | 'is_read' | 'created_at' | 'updated_at'>,
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('offers').insert(data)

  if (error) {
    if (error.message.includes('idx_offers_unique_pending')) {
      return { error: "You already have a pending offer with this founder. Play it cool." }
    }
    return { error: error.message }
  }

  return { error: null }
}

// ── acceptOffer ──

export async function acceptOffer(offerId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('accept_offer', { offer_id: offerId })
  if (error) return { error: error.message }
  return { error: null }
}

// ── declineOffer ──

export async function declineOffer(offerId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('decline_offer', { offer_id: offerId })
  if (error) return { error: error.message }
  return { error: null }
}
