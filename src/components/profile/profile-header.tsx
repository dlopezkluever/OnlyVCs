import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, MapPin, Pencil } from 'lucide-react'

import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/format'
import { useAuthStore } from '@/stores/auth-store'
import { useImageUpload } from '@/hooks/use-image-upload'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProfileEditForm } from '@/components/profile/profile-edit-form'
import { OfferWizard } from '@/components/offers/shoot-your-shot/offer-wizard'
import { ACCEPTED_IMAGE_TYPES } from '@/lib/constants'
import type {
  ProfileData,
  FounderProfileData,
  VcProfileData,
  ProfileStat,
} from '@/types/profile.types'

// ── Helpers ──

function formatStage(stage: string | null): string {
  if (!stage) return 'Vibing'
  return stage
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function getFounderStats(profile: FounderProfileData): ProfileStat[] {
  return [
    { label: 'Bag Secured', value: formatCurrency(profile.total_raised) },
    { label: 'The Ask', value: formatCurrency(profile.target_raise) },
    { label: 'Vibe Check', value: formatStage(profile.funding_stage) },
    { label: 'Score', value: String(profile.heat_score), emoji: '🔥' },
  ]
}

function getVcStats(profile: VcProfileData): ProfileStat[] {
  return [
    {
      label: 'Portfolio',
      value: String(profile.portfolio_companies?.length ?? 0),
    },
    {
      label: 'Check Size',
      value: `${formatCurrency(profile.check_size_min)}–${formatCurrency(profile.check_size_max)}`,
    },
    { label: 'Vibes From', value: profile.location || 'Everywhere' },
    { label: 'Shots Taken', value: '0' },
  ]
}

// ── Cover Gradients ──

const FOUNDER_COVER_GRADIENT =
  'radial-gradient(circle at 30% 50%, rgba(212, 168, 83, 0.18) 0%, transparent 50%), radial-gradient(circle at 70% 30%, rgba(232, 86, 127, 0.12) 0%, transparent 40%), linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)'

const VC_COVER_GRADIENT =
  'radial-gradient(circle at 30% 50%, rgba(100, 120, 160, 0.15) 0%, transparent 50%), radial-gradient(circle at 70% 30%, rgba(212, 168, 83, 0.08) 0%, transparent 40%), linear-gradient(180deg, #161820 0%, #0a0a0a 100%)'

// ── Props ──

interface ProfileHeaderProps {
  profile: ProfileData
  isOwnProfile: boolean
  isEditing: boolean
  onEditToggle: () => void
  onSave: (updates: Record<string, unknown>) => Promise<void>
}

export function ProfileHeader({
  profile,
  isOwnProfile,
  isEditing,
  onEditToggle,
  onSave,
}: ProfileHeaderProps) {
  const viewerRole = useAuthStore((s) => s.role)
  const isFounder = profile.role === 'founder'
  const stats = isFounder
    ? getFounderStats(profile as FounderProfileData)
    : getVcStats(profile as VcProfileData)

  // Image upload state
  const coverUpload = useImageUpload('covers')
  const avatarUpload = useImageUpload('avatars')
  const coverInputRef = useRef<HTMLInputElement>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState<string | null>(null)
  const [pendingCoverUrl, setPendingCoverUrl] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [wizardOpen, setWizardOpen] = useState(false)

  const displayAvatar = pendingAvatarUrl || profile.avatar_url
  const displayCover = pendingCoverUrl || profile.cover_url

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await avatarUpload.upload(file)
    if (url) setPendingAvatarUrl(url)
  }

  async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await coverUpload.upload(file)
    if (url) setPendingCoverUrl(url)
  }

  async function handleFormSave(updates: Record<string, unknown>) {
    setIsSaving(true)
    await onSave({
      ...updates,
      ...(pendingAvatarUrl && { avatar_url: pendingAvatarUrl }),
      ...(pendingCoverUrl && { cover_url: pendingCoverUrl }),
    })
    setPendingAvatarUrl(null)
    setPendingCoverUrl(null)
    setIsSaving(false)
  }

  function handleCancel() {
    setPendingAvatarUrl(null)
    setPendingCoverUrl(null)
    onEditToggle()
  }

  // CTA logic
  function getCta(): { label: string; onClick: () => void } | null {
    if (isOwnProfile) {
      return { label: 'Edit Profile', onClick: onEditToggle }
    }
    if (viewerRole === 'vc' && isFounder) {
      return { label: 'Shoot Your Shot', onClick: () => setWizardOpen(true) }
    }
    if (viewerRole === 'founder' && !isFounder) {
      return { label: 'View Deal Flow', onClick: () => {} }
    }
    return null
  }

  const cta = getCta()
  const profileName = isFounder
    ? (profile as FounderProfileData).startup_name
    : (profile as VcProfileData).fund_name

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      {/* Cover Image */}
      <div className="relative h-[200px] overflow-hidden md:h-[280px]">
        {displayCover ? (
          <img
            src={displayCover}
            alt="Cover"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: isFounder ? FOUNDER_COVER_GRADIENT : VC_COVER_GRADIENT,
            }}
          />
        )}
        {/* Bokeh overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.03) 0%, transparent 50%)',
          }}
        />
        {isOwnProfile && isEditing && (
          <>
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity hover:bg-black/50"
            >
              <div className="flex flex-col items-center gap-1 text-white/80">
                <Camera className="h-8 w-8" />
                <span className="text-sm">
                  {coverUpload.isUploading ? 'Uploading...' : 'Change Cover'}
                </span>
              </div>
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(',')}
              onChange={handleCoverChange}
              className="hidden"
            />
          </>
        )}
      </div>

      {/* Content area */}
      <div className="relative px-4 pb-6 md:px-6">
        {/* Avatar */}
        <div
          className={cn(
            'absolute -top-12 left-4 md:-top-15 md:left-6',
            isOwnProfile && isEditing && 'cursor-pointer',
          )}
          onClick={
            isOwnProfile && isEditing
              ? () => avatarInputRef.current?.click()
              : undefined
          }
        >
          <div
            className={cn(
              'relative size-24 overflow-hidden rounded-full bg-surface md:size-[120px]',
              isFounder ? 'ring-4 ring-rose' : 'ring-4 ring-gold',
            )}
          >
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={profileName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-surface-hover text-2xl text-text-muted">
                {profileName?.charAt(0)?.toUpperCase() ?? '?'}
              </div>
            )}
            {isOwnProfile && isEditing && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                <Camera className="h-5 w-5 text-white/80" />
              </div>
            )}
          </div>
          {isOwnProfile && isEditing && (
            <input
              ref={avatarInputRef}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(',')}
              onChange={handleAvatarChange}
              className="hidden"
            />
          )}
        </div>

        {/* Name / Bio / CTA row */}
        <div className="flex flex-col gap-4 pt-14 md:pt-16">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait">
                {isEditing && isOwnProfile ? (
                  <ProfileEditForm
                    key="edit"
                    profile={profile}
                    onSave={handleFormSave}
                    onCancel={handleCancel}
                    isSaving={isSaving}
                  />
                ) : (
                  <motion.div
                    key="display"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <DisplayInfo profile={profile} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {cta && !isEditing && (
              <Button
                onClick={cta.onClick}
                className={cn(
                  'mt-1 shrink-0 rounded-full px-6 font-semibold',
                  isOwnProfile
                    ? 'border-gold/40 text-gold hover:bg-gold/10'
                    : 'bg-gold text-background hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]',
                )}
                variant={isOwnProfile ? 'outline' : 'default'}
              >
                {isOwnProfile && <Pencil className="mr-1.5 h-3.5 w-3.5" />}
                {cta.label}
              </Button>
            )}
          </div>

          {/* Stats Row */}
          {!isEditing && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4">
              {stats.map((stat, i) => (
                <div key={stat.label} className="flex items-center gap-1.5">
                  {i > 0 && (
                    <span className="mr-2 text-text-muted/40">|</span>
                  )}
                  <span className="text-xs text-text-muted">{stat.label}:</span>
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      stat.value.startsWith('$')
                        ? 'text-gold'
                        : 'text-text-primary',
                    )}
                  >
                    {stat.emoji && `${stat.emoji} `}
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Shoot Your Shot wizard — only rendered for VCs viewing a founder */}
      {viewerRole === 'vc' && isFounder && (
        <OfferWizard
          open={wizardOpen}
          onOpenChange={setWizardOpen}
          founderId={profile.id}
          targetRaise={(profile as FounderProfileData).target_raise}
        />
      )}
    </motion.div>
  )
}

// ── Display Info (read-only) ──

function DisplayInfo({ profile }: { profile: ProfileData }) {
  if (profile.role === 'founder') {
    const fp = profile as FounderProfileData
    return (
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-text-primary">
          {fp.startup_name}
        </h1>
        {fp.display_name && (
          <p className="text-sm text-text-muted">by {fp.display_name}</p>
        )}
        {fp.tagline && (
          <p className="text-text-secondary">{fp.tagline}</p>
        )}
        {fp.industry?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {fp.industry.map((ind) => (
              <Badge key={ind} variant="outline" className="text-xs">
                {ind}
              </Badge>
            ))}
          </div>
        )}
      </div>
    )
  }

  const vp = profile as VcProfileData
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-bold text-text-primary">{vp.fund_name}</h1>
      {vp.display_name && (
        <p className="text-sm text-text-muted">{vp.display_name}</p>
      )}
      {vp.investment_thesis && (
        <p className="text-text-secondary">{vp.investment_thesis}</p>
      )}
      {vp.location && (
        <p className="flex items-center gap-1 text-sm text-text-muted">
          <MapPin className="h-3.5 w-3.5" />
          {vp.location}
        </p>
      )}
    </div>
  )
}
