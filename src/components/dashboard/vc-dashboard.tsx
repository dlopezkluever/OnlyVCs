import { motion } from 'framer-motion'
import { Send } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

export function VcDashboard() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex max-w-2xl flex-col gap-6"
    >
      <h1 className="text-2xl font-bold">Deal Flow</h1>

      {/* Feed placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-border bg-surface p-8 text-center"
      >
        <p className="text-text-muted">
          No posts yet. The founders are warming up... 🔥
        </p>
        <p className="mt-2 text-xs text-text-muted/60">
          Discover founders in the Explore tab
        </p>
      </motion.div>

      {/* Sent Offers section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-border bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-gold" />
            <h2 className="font-semibold">Sent Offers</h2>
          </div>
          <Badge variant="secondary" className="text-xs text-text-muted">
            0 sent
          </Badge>
        </div>
        <p className="mt-3 text-sm text-text-muted">
          You haven't shot your shot yet. Feeling shy? 😏
        </p>
      </motion.div>
    </motion.div>
  )
}
