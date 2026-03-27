import { useState, useEffect } from 'react'
import { useParams } from 'react-router'
import { Loader2 } from 'lucide-react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import { useProfile } from '@/hooks/use-profile'
import { ProfileHeader } from '@/components/profile/profile-header'
import { ProfileTabs } from '@/components/profile/profile-tabs'
import { ProfileEditForm } from '@/components/profile/profile-edit-form'
import { BottomSheet, BottomSheetHeader } from '@/components/ui/bottom-sheet'

export function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const user = useAuthStore((s) => s.user)
  const { profile, isLoading, error, isOwnProfile, refetch } = useProfile(
    id || undefined,
  )
  const [isEditing, setIsEditing] = useState(false)
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  // Cancel edit when crossing md breakpoint
  useEffect(() => {
    if (!isEditing && !mobileSheetOpen) return
    const mql = window.matchMedia('(min-width: 768px)')
    function handleChange() {
      setIsEditing(false)
      setMobileSheetOpen(false)
    }
    mql.addEventListener('change', handleChange)
    return () => mql.removeEventListener('change', handleChange)
  }, [isEditing, mobileSheetOpen])

  function handleEditToggle() {
    if (isEditing) {
      setIsEditing(false)
      return
    }
    if (mobileSheetOpen) {
      setMobileSheetOpen(false)
      return
    }
    // Check if mobile
    const isMobile = !window.matchMedia('(min-width: 768px)').matches
    if (isMobile) {
      setMobileSheetOpen(true)
    } else {
      setIsEditing(true)
    }
  }

  async function handleSave(
    updates: Record<string, unknown>,
  ): Promise<{ error?: string }> {
    if (!user || !profile) return { error: 'Not authenticated' }

    const baseFields: Record<string, unknown> = {}
    const roleFields: Record<string, unknown> = {}
    const baseKeys = ['display_name', 'avatar_url', 'cover_url']

    for (const [key, value] of Object.entries(updates)) {
      if (baseKeys.includes(key)) {
        baseFields[key] = value
      } else {
        roleFields[key] = value
      }
    }

    if (Object.keys(baseFields).length > 0) {
      const { error } = await supabase
        .from('profiles')
        .update(
          baseFields as {
            display_name?: string | null
            avatar_url?: string | null
            cover_url?: string | null
          },
        )
        .eq('id', user.id)
      if (error) return { error: error.message }
    }

    if (Object.keys(roleFields).length > 0) {
      const table =
        profile.role === 'founder' ? 'founder_profiles' : 'vc_profiles'
      const { error } = await supabase
        .from(table)
        .update(roleFields)
        .eq('id', user.id)
      if (error) return { error: error.message }
    }

    setIsEditing(false)
    setMobileSheetOpen(false)
    refetch()
    return {}
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <p className="text-xl font-semibold text-text-primary">
          Profile not found
        </p>
        <p className="text-sm text-text-muted">
          This profile doesn't exist. They probably pivoted.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        isEditing={isEditing}
        onEditToggle={handleEditToggle}
        onSave={handleSave}
      />

      <ProfileTabs profile={profile} isOwnProfile={isOwnProfile} onSave={handleSave} />

      {/* Mobile edit bottom sheet */}
      <BottomSheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
        <BottomSheetHeader
          title="Edit Profile"
          onClose={() => setMobileSheetOpen(false)}
        />
        <ProfileEditForm
          profile={profile}
          onSave={handleSave}
          onCancel={() => setMobileSheetOpen(false)}
          isSaving={false}
        />
      </BottomSheet>
    </div>
  )
}
