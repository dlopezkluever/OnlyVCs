import { useCallback, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImagePlus, Link, Type, X } from 'lucide-react'
import { motion } from 'framer-motion'

import { BottomSheet, BottomSheetHeader } from '@/components/ui/bottom-sheet'
import { Modal, ModalHeader } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { VideoEmbed } from '@/components/feed/video-embed'
import { useImageUpload } from '@/hooks/use-image-upload'
import { usePosts } from '@/hooks/use-posts'
import { createPostSchema, type CreatePostData } from '@/lib/validations/post-schema'
import { cn } from '@/lib/utils'
import type { ContentType } from '@/types/common.types'

interface PostCreateModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const CONTENT_TABS: { value: ContentType; label: string; icon: typeof Type }[] = [
  { value: 'text', label: 'Text', icon: Type },
  { value: 'image', label: 'Image', icon: ImagePlus },
  { value: 'video', label: 'Video', icon: Link },
]

function PostCreateForm({ onClose }: { onClose: () => void }) {
  const [contentType, setContentType] = useState<ContentType>('text')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { upload, isUploading } = useImageUpload('posts')
  const { createPost } = usePosts()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreatePostData>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { contentType: 'text', textContent: '' },
  })

  const handleTabChange = useCallback(
    (type: ContentType) => {
      setContentType(type)
      setValue('contentType', type)
      setImagePreview(null)
    },
    [setValue],
  )

  const handleImageSelect = useCallback(
    (file: File) => {
      setValue('imageFile' as keyof CreatePostData, file as never)
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    },
    [setValue],
  )

  const onSubmit = async (data: CreatePostData) => {
    setIsSubmitting(true)

    let mediaUrl: string | null = null

    if (data.contentType === 'image') {
      const url = await upload(data.imageFile)
      if (!url) {
        setIsSubmitting(false)
        return
      }
      mediaUrl = url
    } else if (data.contentType === 'video') {
      mediaUrl = data.mediaUrl
    }

    await createPost({
      content_type: data.contentType,
      text_content: data.textContent || null,
      media_url: mediaUrl,
    })

    setIsSubmitting(false)
    onClose()
  }

  const textError =
    contentType === 'text'
      ? errors.textContent?.message
      : (errors as Record<string, { message?: string }>).textContent?.message
  const imageError = (errors as Record<string, { message?: string }>).imageFile
    ?.message
  const videoError = (errors as Record<string, { message?: string }>).mediaUrl
    ?.message

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Content type tabs */}
      <div className="flex gap-1 rounded-lg bg-background p-1">
        {CONTENT_TABS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => handleTabChange(value)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              contentType === value
                ? 'bg-surface-raised text-text-primary'
                : 'text-text-muted hover:text-text-secondary',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Image upload area */}
      {contentType === 'image' && (
        <div>
          <Controller
            name={'imageFile' as keyof CreatePostData}
            control={control}
            render={() => (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImageSelect(file)
                  }}
                />
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-64 w-full rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null)
                        setValue('imageFile' as keyof CreatePostData, undefined as never)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-black/80"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border py-10 text-text-muted transition-colors hover:border-border-focus hover:text-text-secondary"
                  >
                    <ImagePlus className="h-8 w-8" />
                    <span className="text-sm">Tap to upload your thirst trap</span>
                  </button>
                )}
              </>
            )}
          />
          {imageError && (
            <p className="mt-1 text-xs text-rose">{imageError}</p>
          )}
        </div>
      )}

      {/* Video URL input */}
      {contentType === 'video' && (
        <div>
          <Input
            {...register('mediaUrl' as keyof CreatePostData)}
            placeholder="Paste YouTube, Vimeo, or Loom URL"
            className="bg-background"
          />
          {videoError && (
            <p className="mt-1 text-xs text-rose">{videoError}</p>
          )}
          <Controller
            name={'mediaUrl' as keyof CreatePostData}
            control={control}
            render={({ field }) => {
              const val = field.value as string | undefined
              return val && !videoError ? (
                <div className="mt-3">
                  <VideoEmbed url={val} />
                </div>
              ) : null
            }}
          />
        </div>
      )}

      {/* Text / caption input */}
      <div>
        <Textarea
          {...register('textContent')}
          placeholder={
            contentType === 'text'
              ? "What's on your mind? Pitch your heart out..."
              : 'Add a caption...'
          }
          rows={contentType === 'text' ? 5 : 3}
          className="resize-none bg-background"
        />
        {textError && (
          <p className="mt-1 text-xs text-rose">{textError}</p>
        )}
      </div>

      {/* Submit */}
      <motion.div whileTap={{ scale: 0.98 }}>
        <Button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="w-full bg-gold text-background hover:bg-gold-light"
        >
          {isSubmitting || isUploading ? 'Posting...' : 'Drop it'}
        </Button>
      </motion.div>
    </form>
  )
}

export function PostCreateModal({ open, onOpenChange }: PostCreateModalProps) {
  const close = useCallback(() => onOpenChange(false), [onOpenChange])

  // Use BottomSheet on mobile, Modal on desktop
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  if (isMobile) {
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange}>
        <BottomSheetHeader title="New Post" onClose={close} />
        <PostCreateForm onClose={close} />
      </BottomSheet>
    )
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalHeader title="New Post" onClose={close} />
      <PostCreateForm onClose={close} />
    </Modal>
  )
}
