import { useEffect } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useOfferCountStore } from '@/stores/offer-count-store'
import { useRealtime } from '@/hooks/use-realtime'

async function fetchPendingCount(founderId: string): Promise<number> {
  const { count } = await supabase
    .from('offers')
    .select('id', { count: 'exact', head: true })
    .eq('founder_id', founderId)
    .eq('status', 'pending')

  return count ?? 0
}

export function useOfferCountSync() {
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const setPendingCount = useOfferCountStore((s) => s.setPendingCount)

  // Initial fetch
  useEffect(() => {
    if (role !== 'founder' || !user) {
      setPendingCount(0)
      return
    }

    fetchPendingCount(user.id).then(setPendingCount)
  }, [user, role, setPendingCount])

  // Realtime sync
  useRealtime({
    table: 'offers',
    filter: user ? `founder_id=eq.${user.id}` : undefined,
    enabled: role === 'founder' && !!user,
    onPayload: () => {
      if (!user) return
      fetchPendingCount(user.id).then(setPendingCount)
    },
  })
}
