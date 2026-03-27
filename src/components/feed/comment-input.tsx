import { useState } from 'react'
import { Send, X } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuthStore } from '@/stores/auth-store'
import { cn } from '@/lib/utils'

interface CommentInputProps {
  onSubmit: (content: string, parentId?: string) => Promise<unknown>
  replyingTo?: { id: string; name: string } | null
  onCancelReply?: () => void
  className?: string
}

export function CommentInput({
  onSubmit,
  replyingTo,
  onCancelReply,
  className,
}: CommentInputProps) {
  const user = useAuthStore((s) => s.user)
  const [value, setValue] = useState('')
  const [isSending, setIsSending] = useState(false)

  if (!user) return null

  const handleSubmit = async () => {
    const trimmed = value.trim()
    if (!trimmed || isSending) return

    setIsSending(true)
    await onSubmit(trimmed, replyingTo?.id)
    setValue('')
    onCancelReply?.()
    setIsSending(false)
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {replyingTo && (
        <div className="flex items-center gap-1 text-xs text-text-muted">
          <span>
            Replying to{' '}
            <span className="font-medium text-text-secondary">
              {replyingTo.name}
            </span>
          </span>
          <button
            type="button"
            onClick={onCancelReply}
            className="rounded p-0.5 hover:bg-surface-hover"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback>
            {user.email.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit()
            }
          }}
          placeholder="Add a comment..."
          className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
          disabled={isSending}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!value.trim() || isSending}
          className="text-gold transition-opacity disabled:opacity-30"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
