import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

import { PostCard } from '@/components/feed/post-card'
import { usePosts } from '@/hooks/use-posts'
import { useAuthStore } from '@/stores/auth-store'

interface FeedListProps {
  founderId?: string
}

export function FeedList({ founderId }: FeedListProps) {
  const role = useAuthStore((s) => s.role)
  const { posts, isLoading, hasMore, newPostCount, loadMore, showNewPosts } =
    usePosts(founderId ? { founderId } : undefined)
  const sentinelRef = useRef<HTMLDivElement>(null)

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore()
        }
      },
      { rootMargin: '200px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, isLoading, loadMore])

  // Loading skeleton
  if (isLoading && posts.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-surface-raised" />
              <div className="flex-1">
                <div className="h-3 w-28 animate-pulse rounded bg-surface-raised" />
                <div className="mt-1.5 h-2 w-16 animate-pulse rounded bg-surface-raised" />
              </div>
            </div>
            <div className="mt-3 h-40 animate-pulse rounded-lg bg-surface-raised" />
            <div className="mt-3 flex gap-2">
              <div className="h-7 w-14 animate-pulse rounded-lg bg-surface-raised" />
              <div className="h-7 w-14 animate-pulse rounded-lg bg-surface-raised" />
              <div className="h-7 w-14 animate-pulse rounded-lg bg-surface-raised" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Empty state
  if (!isLoading && posts.length === 0) {
    const emptyMessage =
      role === 'founder'
        ? "Your feed is empty. Time to post some thirst traps..."
        : "No posts yet. The founders are warming up..."

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-surface p-8 text-center"
      >
        <p className="text-text-muted">{emptyMessage}</p>
        <p className="mt-2 text-xs text-text-muted/60">
          {role === 'founder'
            ? 'Tap the + button to create your first post'
            : 'Discover founders in the Explore tab'}
        </p>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* New posts indicator */}
      {newPostCount > 0 && (
        <motion.button
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          type="button"
          onClick={showNewPosts}
          className="self-center rounded-full bg-gold/20 px-4 py-1.5 text-xs font-medium text-gold transition-colors hover:bg-gold/30"
        >
          {newPostCount} new {newPostCount === 1 ? 'post' : 'posts'} — tap to
          refresh
        </motion.button>
      )}

      {/* Posts */}
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-1" />

      {/* Loading more indicator */}
      {isLoading && posts.length > 0 && (
        <div className="flex justify-center py-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-gold border-t-transparent" />
        </div>
      )}
    </div>
  )
}
