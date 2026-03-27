import { useState } from 'react'
import { Pencil, Trash2, Video } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { VideoEmbed } from '@/components/feed/video-embed'
import type { FounderProfileData } from '@/types/profile.types'

interface DemoTabProps {
  profile: FounderProfileData
  isOwnProfile: boolean
  onSave: (updates: Record<string, unknown>) => Promise<{ error?: string }>
}

const SUPPORTED_HOSTS = ['youtube.com', 'youtu.be', 'vimeo.com', 'loom.com']

function isSupportedVideoUrl(str: string): boolean {
  try {
    const hostname = new URL(str).hostname
    return SUPPORTED_HOSTS.some((h) => hostname.includes(h))
  } catch {
    return false
  }
}

export function DemoTab({ profile, isOwnProfile, onSave }: DemoTabProps) {
  const currentUrl = profile.demo_url
  const currentDesc = profile.demo_description
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState(currentDesc ?? '')
  const [isEditingUrl, setIsEditingUrl] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAddUrl() {
    const trimmed = url.trim()
    if (!trimmed) return

    if (!isSupportedVideoUrl(trimmed)) {
      setError('Please enter a YouTube, Vimeo, or Loom URL')
      return
    }

    setError(null)
    setIsSaving(true)
    const result = await onSave({ demo_url: trimmed })
    setIsSaving(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setUrl('')
    setIsEditingUrl(false)
  }

  async function handleRemove() {
    setIsSaving(true)
    await onSave({ demo_url: null, demo_description: null })
    setIsSaving(false)
    setIsEditingUrl(false)
    setDescription('')
  }

  async function handleSaveDescription() {
    setIsSaving(true)
    const result = await onSave({ demo_description: description.trim() || null })
    setIsSaving(false)
    if (result.error) {
      setError(result.error)
    }
  }

  function handleEditUrl() {
    setUrl(currentUrl ?? '')
    setIsEditingUrl(true)
    setError(null)
  }

  function handleCancelEdit() {
    setIsEditingUrl(false)
    setUrl('')
    setError(null)
  }

  // URL is set and not editing URL → show embed
  if (currentUrl && !isEditingUrl) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4"
      >
        {/* Video embed */}
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <VideoEmbed url={currentUrl} />

          {/* Owner controls */}
          {isOwnProfile && (
            <div className="flex justify-end gap-1 border-t border-border px-3 py-2">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleEditUrl}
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
            </div>
          )}
        </div>

        {/* Description — owner: editable textarea + save button */}
        {isOwnProfile && (
          <div className="flex flex-col gap-2">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description for your demo..."
              className="min-h-[60px] resize-none"
            />
            {description !== (currentDesc ?? '') && (
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={handleSaveDescription}
                  disabled={isSaving}
                  className="bg-gold text-black hover:bg-gold/90"
                >
                  {isSaving ? 'Saving...' : 'Save Description'}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Description — visitor: read-only text */}
        {!isOwnProfile && currentDesc && (
          <p className="text-sm text-text-secondary">{currentDesc}</p>
        )}

        {error && <p className="text-xs text-rose">{error}</p>}
      </motion.div>
    )
  }

  // Owner: empty state or editing URL → show input
  if (isOwnProfile) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-border bg-surface p-8"
      >
        <Video className="mb-3 h-10 w-10 text-text-muted/40" />
        <p className="mb-4 text-sm text-text-muted">
          {isEditingUrl ? 'Update your demo video link' : 'No product demo linked yet'}
        </p>

        <div className="flex w-full max-w-md gap-2">
          <Input
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              if (error) setError(null)
            }}
            placeholder="https://youtu.be/..."
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
          />
          <Button
            onClick={handleAddUrl}
            disabled={isSaving || !url.trim()}
            className="bg-gold text-black hover:bg-gold/90"
          >
            {isEditingUrl ? 'Update' : 'Add'}
          </Button>
          {isEditingUrl && (
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-rose">{error}</p>}

        <p className="mt-3 text-xs text-text-muted/60">
          Paste a YouTube, Vimeo, or Loom link
        </p>
      </motion.div>
    )
  }

  // Visitor: no URL set
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-border bg-surface p-8">
      <p className="text-center text-sm text-text-muted">
        No demo video available yet. It works on their machine though.
      </p>
    </div>
  )
}
