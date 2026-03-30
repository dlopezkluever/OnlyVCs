import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ReactionBar } from '@/components/feed/reaction-bar'
import { CommentThread } from '@/components/feed/comment-thread'
import { VideoEmbed } from '@/components/feed/video-embed'
import { useReactions } from '@/hooks/use-reactions'
import { useComments } from '@/hooks/use-comments'
import { timeAgo } from '@/lib/date-utils'
import { cn } from '@/lib/utils'
import type { PostWithAuthor } from '@/types/post.types'

interface PostCardProps {
  post: PostWithAuthor
}

export function PostCard({ post }: PostCardProps) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [showComments, setShowComments] = useState(false)

  const { counts, userReactions, toggleReaction } = useReactions(post.id)
  const comments = useComments(post.id)

  const authorName =
    post.profiles.display_name ?? post.profiles.founder_profiles?.startup_name
  const authorInitial = authorName?.charAt(0).toUpperCase() ?? '?'
  const totalReactions = counts.interested + counts.bullish + counts.watching

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate(`/profile/${post.founder_id}`)}
          className="shrink-0"
        >
          <Avatar size="lg">
            {post.profiles.avatar_url && (
              <AvatarImage src={post.profiles.avatar_url} alt={authorName ?? ''} />
            )}
            <AvatarFallback>{authorInitial}</AvatarFallback>
          </Avatar>
        </button>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => navigate(`/profile/${post.founder_id}`)}
            className="flex items-center gap-1.5 text-left"
          >
            <span className="truncate text-sm font-semibold text-text-primary">
              {authorName}
            </span>
            <span className="truncate text-xs text-text-muted">
              {post.profiles.founder_profiles?.startup_name}
            </span>
          </button>
          <span className="text-xs text-text-muted">
            {timeAgo(post.created_at)}
          </span>
        </div>
      </div>

      {/* Content area */}
      {post.content_type === 'image' && post.media_url && (
        <img
          src={post.media_url}
          alt="Post content"
          className="w-full object-cover"
          loading="lazy"
        />
      )}

      {post.content_type === 'video' && post.media_url && (
        <VideoEmbed url={post.media_url} />
      )}

      {/* Text content / caption */}
      {post.text_content && (
        <div className="px-4 pt-2">
          {post.content_type === 'text' ? (
            <div>
              <p
                className={cn(
                  'whitespace-pre-wrap text-sm text-text-primary',
                  !expanded && 'line-clamp-3',
                )}
              >
                {post.text_content}
              </p>
              {!expanded && post.text_content.length > 200 && (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="text-xs text-text-muted hover:text-text-secondary"
                >
                  ...more
                </button>
              )}
            </div>
          ) : (
            <p className="text-sm text-text-primary">
              <span className="font-semibold">{authorName}</span>{' '}
              {post.text_content}
            </p>
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="px-3 pt-2">
        <ReactionBar
          counts={counts}
          userReactions={userReactions}
          onToggleReaction={toggleReaction}
          commentCount={comments.commentCount}
          onCommentClick={() => setShowComments((s) => !s)}
        />
      </div>

      {/* Engagement line */}
      {totalReactions > 0 && (
        <p className="px-4 pt-1 text-xs font-medium text-gold">
          {totalReactions} VCs are interested
        </p>
      )}

      {/* Inline comment preview */}
      <div className="px-4 pb-3 pt-1">
        <CommentThread
          postId={post.id}
          previewComments={comments.previewComments}
          commentCount={comments.commentCount}
          showComments={showComments}
          comments={comments.comments}
          isLoading={comments.isLoading}
          fetchComments={comments.fetchComments}
          addComment={comments.addComment}
          deleteComment={comments.deleteComment}
        />
      </div>
    </motion.article>
  )
}
