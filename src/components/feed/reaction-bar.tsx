import { motion } from 'framer-motion'
import { Bookmark, MessageCircle } from 'lucide-react'
import { useState } from 'react'

import { REACTION_EMOJI, REACTION_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ReactionType } from '@/types/common.types'
import type { ReactionCounts, UserReactions } from '@/types/post.types'

interface ReactionBarProps {
  counts: ReactionCounts
  userReactions: UserReactions
  onToggleReaction: (type: ReactionType) => void
  commentCount: number
  onCommentClick: () => void
}

export function ReactionBar({
  counts,
  userReactions,
  onToggleReaction,
  commentCount,
  onCommentClick,
}: ReactionBarProps) {
  const [bookmarked, setBookmarked] = useState(false)

  return (
    <div className="flex items-center justify-between px-1">
      {/* Reactions + comments */}
      <div className="flex items-center gap-1">
        {REACTION_TYPES.map((type) => (
          <ReactionButton
            key={type}
            type={type}
            count={counts[type]}
            active={userReactions[type]}
            onToggle={() => onToggleReaction(type)}
          />
        ))}

        {/* Comment button */}
        <button
          type="button"
          onClick={onCommentClick}
          className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-text-secondary transition-colors hover:bg-surface-hover"
        >
          <MessageCircle className="h-4 w-4" />
          {commentCount > 0 && (
            <span className="text-xs">{commentCount}</span>
          )}
        </button>
      </div>

      {/* Bookmark */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        onClick={() => setBookmarked((b) => !b)}
        className={cn(
          'rounded-lg p-1.5 transition-colors hover:bg-surface-hover',
          bookmarked ? 'text-gold' : 'text-text-secondary',
        )}
      >
        <Bookmark
          className="h-4 w-4"
          fill={bookmarked ? 'currentColor' : 'none'}
        />
      </motion.button>
    </div>
  )
}

function ReactionButton({
  type,
  count,
  active,
  onToggle,
}: {
  type: ReactionType
  count: number
  active: boolean
  onToggle: () => void
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={onToggle}
      className={cn(
        'flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors',
        active
          ? 'bg-gold/10 text-gold'
          : 'text-text-secondary hover:bg-surface-hover',
      )}
    >
      <span className="text-base">{REACTION_EMOJI[type]}</span>
      {count > 0 && <span className="text-xs font-medium">{count}</span>}
    </motion.button>
  )
}
