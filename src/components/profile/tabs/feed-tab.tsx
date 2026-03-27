import { useState } from 'react'
import { Plus } from 'lucide-react'

import { FeedList } from '@/components/feed/feed-list'
import { PostCreateModal } from '@/components/feed/post-create-modal'
import { Button } from '@/components/ui/button'

interface FeedTabProps {
  founderId: string
  isOwnProfile: boolean
}

export function FeedTab({ founderId, isOwnProfile }: FeedTabProps) {
  const [postModalOpen, setPostModalOpen] = useState(false)

  return (
    <div className="flex flex-col gap-3">
      {isOwnProfile && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPostModalOpen(true)}
            className="text-gold hover:text-gold/80 hover:bg-gold/10"
          >
            <Plus className="mr-1 h-4 w-4" />
            New Post
          </Button>
        </div>
      )}

      <FeedList founderId={founderId} />

      <PostCreateModal
        open={postModalOpen}
        onOpenChange={setPostModalOpen}
      />
    </div>
  )
}
