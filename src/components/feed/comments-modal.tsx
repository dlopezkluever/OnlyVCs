import { useCallback, useState } from 'react'
import { Trash2 } from 'lucide-react'

import { BottomSheet, BottomSheetHeader } from '@/components/ui/bottom-sheet'
import { Modal, ModalHeader } from '@/components/ui/modal'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CommentInput } from '@/components/feed/comment-input'
import { useAuthStore } from '@/stores/auth-store'
import { timeAgo } from '@/lib/date-utils'
import type { CommentWithAuthor } from '@/types/post.types'

interface CommentsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  comments: CommentWithAuthor[]
  isLoading: boolean
  onAddComment: (content: string, parentId?: string) => Promise<unknown>
  onDeleteComment: (commentId: string) => Promise<void>
}

export function CommentsModal({
  open,
  onOpenChange,
  comments,
  isLoading,
  onAddComment,
  onDeleteComment,
}: CommentsModalProps) {
  const close = useCallback(() => onOpenChange(false), [onOpenChange])
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const content = (
    <CommentsContent
      comments={comments}
      isLoading={isLoading}
      onAddComment={onAddComment}
      onDeleteComment={onDeleteComment}
    />
  )

  if (isMobile) {
    return (
      <BottomSheet open={open} onOpenChange={onOpenChange}>
        <BottomSheetHeader title="Comments" onClose={close} />
        {content}
      </BottomSheet>
    )
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalHeader title="Comments" onClose={close} />
      {content}
    </Modal>
  )
}

function CommentsContent({
  comments,
  isLoading,
  onAddComment,
  onDeleteComment,
}: {
  comments: CommentWithAuthor[]
  isLoading: boolean
  onAddComment: (content: string, parentId?: string) => Promise<unknown>
  onDeleteComment: (commentId: string) => Promise<void>
}) {
  const user = useAuthStore((s) => s.user)
  const [replyTarget, setReplyTarget] = useState<{
    id: string
    name: string
  } | null>(null)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 py-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-2">
            <div className="h-6 w-6 animate-pulse rounded-full bg-surface-raised" />
            <div className="flex-1">
              <div className="h-3 w-24 animate-pulse rounded bg-surface-raised" />
              <div className="mt-1 h-3 w-48 animate-pulse rounded bg-surface-raised" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Thread */}
      <div className="max-h-[50vh] space-y-3 overflow-y-auto">
        {comments.length === 0 && (
          <p className="py-6 text-center text-sm text-text-muted">
            No comments yet. Break the ice.
          </p>
        )}
        {comments.map((comment) => (
          <div key={comment.id}>
            <CommentRow
              comment={comment}
              isOwn={comment.user_id === user?.id}
              onReply={() =>
                setReplyTarget({
                  id: comment.id,
                  name: comment.profiles.display_name ?? 'someone',
                })
              }
              onDelete={() => onDeleteComment(comment.id)}
            />
            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="ml-8 mt-2 space-y-2 border-l border-border pl-3">
                {comment.replies.map((reply) => (
                  <CommentRow
                    key={reply.id}
                    comment={reply}
                    isOwn={reply.user_id === user?.id}
                    onDelete={() => onDeleteComment(reply.id)}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="border-t border-border pt-3">
        <CommentInput
          onSubmit={onAddComment}
          replyingTo={replyTarget}
          onCancelReply={() => setReplyTarget(null)}
        />
      </div>
    </div>
  )
}

function CommentRow({
  comment,
  isOwn,
  onReply,
  onDelete,
}: {
  comment: CommentWithAuthor
  isOwn: boolean
  onReply?: () => void
  onDelete: () => void
}) {
  const name = comment.profiles.display_name ?? 'Anonymous'
  const initial = name.charAt(0).toUpperCase()

  return (
    <div className="group flex gap-2">
      <Avatar size="sm">
        {comment.profiles.avatar_url && (
          <AvatarImage src={comment.profiles.avatar_url} alt={name} />
        )}
        <AvatarFallback>{initial}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xs font-semibold text-text-primary">
            {name}
          </span>
          <span className="text-[10px] text-text-muted">
            {timeAgo(comment.created_at)}
          </span>
        </div>
        <p className="text-sm text-text-secondary">{comment.content}</p>
        <div className="mt-0.5 flex items-center gap-2">
          {onReply && (
            <button
              type="button"
              onClick={onReply}
              className="text-[10px] font-medium text-text-muted hover:text-text-secondary"
            >
              Reply
            </button>
          )}
          {isOwn && (
            <button
              type="button"
              onClick={onDelete}
              className="opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Trash2 className="h-3 w-3 text-text-muted hover:text-rose" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
