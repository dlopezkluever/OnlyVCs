import { useCallback, useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type {
  FounderProfileData,
  ProfileData,
  VcProfileData,
} from '@/types/profile.types'

interface UseProfileReturn {
  profile: ProfileData | null
  isLoading: boolean
  error: string | null
  isOwnProfile: boolean
  refetch: () => void
}

export function useProfile(userId?: string): UseProfileReturn {
  const authUser = useAuthStore((s) => s.user)
  const targetId = userId || authUser?.id

  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isOwnProfile = !!authUser && targetId === authUser.id

  const fetchProfile = useCallback(async () => {
    if (!targetId) {
      setProfile(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    const { data, error: queryError } = await supabase
      .from('profiles')
      .select('*, founder_profiles(*), vc_profiles(*)')
      .eq('id', targetId)
      .maybeSingle()

    if (queryError) {
      setError(queryError.message)
      setProfile(null)
      setIsLoading(false)
      return
    }

    if (!data) {
      setProfile(null)
      setIsLoading(false)
      return
    }

    // Merge base profile with role-specific data
    const { founder_profiles, vc_profiles, ...baseProfile } = data as {
      founder_profiles: Record<string, unknown> | null
      vc_profiles: Record<string, unknown> | null
      [key: string]: unknown
    }

    if (data.role === 'founder' && founder_profiles) {
      setProfile({
        ...baseProfile,
        ...founder_profiles,
        id: data.id as string,
        role: 'founder',
      } as FounderProfileData)
    } else if (data.role === 'vc' && vc_profiles) {
      setProfile({
        ...baseProfile,
        ...vc_profiles,
        id: data.id as string,
        role: 'vc',
      } as VcProfileData)
    } else {
      setProfile(null)
    }

    setIsLoading(false)
  }, [targetId])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  return { profile, isLoading, error, isOwnProfile, refetch: fetchProfile }
}
