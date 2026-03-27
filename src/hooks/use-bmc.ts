import { useCallback, useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'

export interface BmcData {
  problem: string | null
  solution: string | null
  key_partners: string | null
  key_activities: string | null
  value_propositions: string | null
  customer_relationships: string | null
  customer_segments: string | null
  channels: string | null
  revenue_streams: string | null
  cost_structure: string | null
}

const BMC_FIELDS =
  'problem, solution, key_partners, key_activities, value_propositions, customer_relationships, customer_segments, channels, revenue_streams, cost_structure'

export function useBmc(founderId: string) {
  const user = useAuthStore((s) => s.user)
  const [bmc, setBmc] = useState<BmcData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('bmc')
        .select(BMC_FIELDS)
        .eq('founder_id', founderId)
        .maybeSingle()

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setIsLoading(false)
        return
      }

      setBmc(data as BmcData | null)
      setIsLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [founderId])

  const saveBmc = useCallback(
    async (data: BmcData): Promise<boolean> => {
      if (!user) return false

      setIsSaving(true)
      setError(null)

      const { error: upsertError } = await supabase
        .from('bmc')
        .upsert(
          { founder_id: user.id, ...data },
          { onConflict: 'founder_id' },
        )

      setIsSaving(false)

      if (upsertError) {
        setError(upsertError.message)
        return false
      }

      setBmc(data)
      return true
    },
    [user],
  )

  return { bmc, isLoading, error, saveBmc, isSaving }
}
