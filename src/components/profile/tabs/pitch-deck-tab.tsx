import { useState } from 'react'
import { ExternalLink, FileText, Pencil, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { FounderProfileData } from '@/types/profile.types'

interface PitchDeckTabProps {
  profile: FounderProfileData
  isOwnProfile: boolean
  onSave: (updates: Record<string, unknown>) => Promise<{ error?: string }>
}

function isValidUrl(str: string): boolean {
  try {
    new URL(str)
    return true
  } catch {
    return false
  }
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

export function PitchDeckTab({ profile, isOwnProfile, onSave }: PitchDeckTabProps) {
  const currentUrl = profile.pitch_deck_url
  const [url, setUrl] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAdd() {
    const trimmed = url.trim()
    if (!trimmed) return

    if (!isValidUrl(trimmed)) {
      setError('Please enter a valid URL')
      return
    }

    setError(null)
    setIsSaving(true)
    const result = await onSave({ pitch_deck_url: trimmed })
    setIsSaving(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setUrl('')
    setIsEditing(false)
  }

  async function handleRemove() {
    setIsSaving(true)
    await onSave({ pitch_deck_url: null })
    setIsSaving(false)
    setIsEditing(false)
  }

  function handleEdit() {
    setUrl(currentUrl ?? '')
    setIsEditing(true)
    setError(null)
  }

  function handleCancel() {
    setIsEditing(false)
    setUrl('')
    setError(null)
  }

  // URL is set and not editing → show preview card
  if (currentUrl && !isEditing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-surface p-5"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gold/10">
            <FileText className="h-6 w-6 text-gold" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-text-primary">Pitch Deck</p>
            <p className="truncate text-xs text-text-muted">{getHostname(currentUrl)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => window.open(currentUrl, '_blank', 'noopener,noreferrer')}
              className="bg-gold text-black hover:bg-gold/90"
            >
              <ExternalLink className="mr-1 h-3.5 w-3.5" />
              View Pitch Deck
            </Button>
            {isOwnProfile && (
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleEdit}
                  className="text-text-muted hover:text-text-primary"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleRemove}
                  disabled={isSaving}
                  className="text-text-muted hover:text-rose"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  // Owner: empty state or editing → show input
  if (isOwnProfile) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-border bg-surface p-8"
      >
        <FileText className="mb-3 h-10 w-10 text-text-muted/40" />
        <p className="mb-4 text-sm text-text-muted">
          {isEditing ? 'Update your pitch deck link' : 'No pitch deck linked yet'}
        </p>

        <div className="flex w-full max-w-md gap-2">
          <Input
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              if (error) setError(null)
            }}
            placeholder="https://..."
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <Button
            onClick={handleAdd}
            disabled={isSaving || !url.trim()}
            className="bg-gold text-black hover:bg-gold/90"
          >
            {isEditing ? 'Update' : 'Add'}
          </Button>
          {isEditing && (
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-rose">{error}</p>}

        <p className="mt-3 text-xs text-text-muted/60">
          Supports Google Slides, Docsend, Canva, or any public URL
        </p>
      </motion.div>
    )
  }

  // Visitor: no URL set
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-border bg-surface p-8">
      <p className="text-center text-sm text-text-muted">
        No pitch deck uploaded yet. Ask them nicely.
      </p>
    </div>
  )
}
