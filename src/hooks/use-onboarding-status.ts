import { useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { OnboardingStatus } from '@/types/common.types'

export function useOnboardingStatus() {
  const user = useAuthStore((s) => s.user)
  const role = useAuthStore((s) => s.role)
  const [status, setStatus] = useState<OnboardingStatus>('unauthenticated')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setStatus('unauthenticated')
      setIsLoading(false)
      return
    }

    if (!role) {
      setStatus('needs-onboarding')
      setIsLoading(false)
      return
    }

    const table = role === 'founder' ? 'founder_profiles' : 'vc_profiles'

    setIsLoading(true)
    supabase
      .from(table)
      .select('id')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        setStatus(data ? 'onboarded' : 'needs-onboarding')
        setIsLoading(false)
      })
  }, [user?.id, role])

  return { status, isLoading }
}
