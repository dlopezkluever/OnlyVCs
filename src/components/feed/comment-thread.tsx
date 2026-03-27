import { useEffect, useState } from 'react'

import { CommentsModal } from '@/components/feed/comments-modal'
import { CommentInput } from '@/components/feed/comment-input'
import type { CommentWithAuthor } from '@/types/post.types'

interface CommentThreadProps {
  postId: string
  previewComments: CommentWithAuthor[]
  commentCount: number
  showComments: boolean
  comments: CommentWithAuthor[]
  isLoading: boolean
  fetchComments: () => Promise<void>
  addComment: (content: string, parentId?: string) => Promise<unknown>
  deleteComment: (commentId: string) => Promise<void>
}

export function CommentThread({
  previewComments,
  commentCount,
  showComments,
  comments,
  isLoading,
  fetchComments,
  addComment,
  deleteComment,
}: CommentThreadProps) {
  const [modalOpen, setModalOpen] = useState(false)

  // Fetch full comments when modal opens
  useEffect(() => {
    if (modalOpen) {
      fetchComments()
    }
  }, [modalOpen, fetchComments])

  return (
    <div className="flex flex-col gap-1">
      {/* View all comments link */}
      {commentCount > 2 && (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="text-left text-xs text-text-muted hover:text-text-secondary"
        >
          View all {commentCount} comments
        </button>
      )}

      {/* Inline preview: top 2 comments */}
      {previewComments.map((comment) => (
        <p key={comment.id} className="truncate text-sm">
          <span className="font-semibold text-text-primary">
            {comment.profiles.display_name ?? 'Anonymous'}
          </span>{' '}
          <span className="text-text-secondary">{comment.content}</span>
        </p>
      ))}

      {/* Inline comment input (shown when comment button is toggled) */}
      {showComments && (
        <CommentInput
          onSubmit={addComment}
          className="mt-1 border-t border-border pt-2"
        />
      )}

      {/* Full thread modal */}
      <CommentsModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        comments={comments}
        isLoading={isLoading}
        onAddComment={addComment}
        onDeleteComment={deleteComment}
      />
    </div>
  )
}
