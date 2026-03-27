import { useCallback, useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { ReactionType } from '@/types/common.types'
import type { ReactionCounts, UserReactions } from '@/types/post.types'

const EMPTY_COUNTS: ReactionCounts = {
  interested: 0,
  bullish: 0,
  watching: 0,
}

const EMPTY_USER_REACTIONS: UserReactions = {
  interested: false,
  bullish: false,
  watching: false,
}

export function useReactions(postId: string) {
  const user = useAuthStore((s) => s.user)
  const [counts, setCounts] = useState<ReactionCounts>(EMPTY_COUNTS)
  const [userReactions, setUserReactions] =
    useState<UserReactions>(EMPTY_USER_REACTIONS)
  const [isLoading, setIsLoading] = useState(true)

  // Initial fetch
  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase
        .from('reactions')
        .select('reaction_type, user_id')
        .eq('post_id', postId)

      if (cancelled || error || !data) {
        if (!cancelled) setIsLoading(false)
        return
      }

      const newCounts: ReactionCounts = {
        interested: 0,
        bullish: 0,
        watching: 0,
      }
      const newUserReactions: UserReactions = {
        interested: false,
        bullish: false,
        watching: false,
      }

      for (const row of data) {
        const type = row.reaction_type as ReactionType
        newCounts[type]++
        if (row.user_id === user?.id) {
          newUserReactions[type] = true
        }
      }

      setCounts(newCounts)
      setUserReactions(newUserReactions)
      setIsLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [postId, user?.id])

  const fetchReactions = useCallback(async () => {
    const { data, error } = await supabase
      .from('reactions')
      .select('reaction_type, user_id')
      .eq('post_id', postId)

    if (error || !data) return

    const newCounts: ReactionCounts = {
      interested: 0,
      bullish: 0,
      watching: 0,
    }
    const newUserReactions: UserReactions = {
      interested: false,
      bullish: false,
      watching: false,
    }

    for (const row of data) {
      const type = row.reaction_type as ReactionType
      newCounts[type]++
      if (row.user_id === user?.id) {
        newUserReactions[type] = true
      }
    }

    setCounts(newCounts)
    setUserReactions(newUserReactions)
  }, [postId, user?.id])

  const toggleReaction = useCallback(
    async (type: ReactionType) => {
      if (!user) return

      const isActive = userReactions[type]

      // Optimistic update
      setUserReactions((prev) => ({ ...prev, [type]: !isActive }))
      setCounts((prev) => ({
        ...prev,
        [type]: prev[type] + (isActive ? -1 : 1),
      }))

      if (isActive) {
        const { error } = await supabase
          .from('reactions')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id)
          .eq('reaction_type', type)

        if (error) {
          setUserReactions((prev) => ({ ...prev, [type]: true }))
          setCounts((prev) => ({ ...prev, [type]: prev[type] + 1 }))
        }
      } else {
        const { error } = await supabase.from('reactions').insert({
          post_id: postId,
          user_id: user.id,
          reaction_type: type,
        })

        if (error) {
          setUserReactions((prev) => ({ ...prev, [type]: false }))
          setCounts((prev) => ({ ...prev, [type]: prev[type] - 1 }))
        }
      }
    },
    [postId, user, userReactions],
  )

  return {
    counts,
    userReactions,
    isLoading,
    toggleReaction,
    refetch: fetchReactions,
  }
}
