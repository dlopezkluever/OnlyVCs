import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Plus } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { FeedList } from '@/components/feed/feed-list'
import { PostCreateModal } from '@/components/feed/post-create-modal'

export function FounderDashboard() {
  const [createOpen, setCreateOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex max-w-2xl flex-col gap-6"
    >
      <h1 className="text-2xl font-bold">Your Feed</h1>

      {/* Feed */}
      <FeedList />

      {/* Offers section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-border bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-gold" />
            <h2 className="font-semibold">Offers</h2>
          </div>
          <Badge variant="secondary" className="text-xs text-text-muted">
            0 new
          </Badge>
        </div>
        <p className="mt-3 text-sm text-text-muted">
          No offers yet. Your DMs are dry.
        </p>
      </motion.div>

      {/* Floating action button for post creation */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={() => setCreateOpen(true)}
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-background shadow-lg transition-colors hover:bg-gold-light md:bottom-8 md:right-8"
      >
        <Plus className="h-6 w-6" />
      </motion.button>

      {/* Post creation modal */}
      <PostCreateModal open={createOpen} onOpenChange={setCreateOpen} />
    </motion.div>
  )
}
