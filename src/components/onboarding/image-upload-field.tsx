import { useRef, useEffect, useState } from 'react'
import { Camera, ImageIcon, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { ACCEPTED_IMAGE_TYPES } from '@/lib/constants'

interface ImageUploadFieldProps {
  label: string
  value: File | null | undefined
  onChange: (file: File | null) => void
  variant: 'avatar' | 'cover'
  error?: string
  optional?: boolean
}

export function ImageUploadField({
  label,
  value,
  onChange,
  variant,
  error,
  optional,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (!value) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(value)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  function handleClick() {
    inputRef.current?.click()
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    onChange(file)
  }

  function handleRemove(e: React.MouseEvent) {
    e.stopPropagation()
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const isAvatar = variant === 'avatar'

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-text-primary">
        {label}
        {optional && (
          <span className="ml-1 text-text-muted">(optional)</span>
        )}
      </span>

      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleClick()
          }
        }}
        className={cn(
          'relative flex cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-text-muted/40 bg-surface transition-all hover:border-gold/60 hover:bg-surface-hover',
          isAvatar
            ? 'h-24 w-24 rounded-full'
            : 'aspect-video w-full rounded-xl',
          error && 'border-rose/60',
        )}
      >
        {preview ? (
          <>
            <img
              src={preview}
              alt="Preview"
              className={cn(
                'h-full w-full object-cover',
                isAvatar ? 'rounded-full' : 'rounded-xl',
              )}
            />
            <button
              type="button"
              onClick={handleRemove}
              className={cn(
                'absolute flex h-6 w-6 items-center justify-center rounded-full bg-background/80 text-text-primary transition-colors hover:bg-rose hover:text-white',
                isAvatar ? 'right-0 top-0' : 'right-2 top-2',
              )}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1 text-text-muted">
            {isAvatar ? (
              <Camera className="h-6 w-6" />
            ) : (
              <ImageIcon className="h-6 w-6" />
            )}
            {!isAvatar && (
              <span className="text-xs">Click to upload</span>
            )}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        onChange={handleChange}
        className="hidden"
      />

      {error && (
        <span className="text-xs text-rose">{error}</span>
      )}
    </div>
  )
}
