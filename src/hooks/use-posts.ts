import { useCallback, useEffect, useRef, useState } from 'react'

import { supabase } from '@/lib/supabase'
import { FEED_PAGE_SIZE } from '@/lib/constants'
import { useAuthStore } from '@/stores/auth-store'
import type { PostWithAuthor } from '@/types/post.types'

interface UsePostsOptions {
  founderId?: string
}

const POST_SELECT =
  '*, profiles!posts_founder_id_fkey(id, display_name, avatar_url, role), founder_profiles!posts_founder_id_fkey(startup_name)'

async function queryPosts(founderId?: string, cursor?: string) {
  let query = supabase
    .from('posts')
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
    .limit(FEED_PAGE_SIZE)

  if (founderId) {
    query = query.eq('founder_id', founderId)
  }

  if (cursor) {
    query = query.lt('created_at', cursor)
  }

  return query
}

export function usePosts(options?: UsePostsOptions) {
  const user = useAuthStore((s) => s.user)
  const founderId = options?.founderId
  const [posts, setPosts] = useState<PostWithAuthor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const cursorRef = useRef<string | null>(null)
  const [newPostCount, setNewPostCount] = useState(0)

  // Initial fetch + refetch when founderId changes
  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)
      cursorRef.current = null

      const { data, error: fetchError } = await queryPosts(founderId)

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setIsLoading(false)
        return
      }

      const fetched = (data ?? []) as unknown as PostWithAuthor[]
      setPosts(fetched)
      setHasMore(fetched.length === FEED_PAGE_SIZE)
      if (fetched.length > 0) {
        cursorRef.current = fetched[fetched.length - 1].created_at
      }
      setIsLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [founderId])

  const loadMore = useCallback(async () => {
    if (!cursorRef.current) return

    const { data, error: fetchError } = await queryPosts(
      founderId,
      cursorRef.current,
    )

    if (fetchError) {
      setError(fetchError.message)
      return
    }

    const fetched = (data ?? []) as unknown as PostWithAuthor[]
    setPosts((prev) => [...prev, ...fetched])
    setHasMore(fetched.length === FEED_PAGE_SIZE)
    if (fetched.length > 0) {
      cursorRef.current = fetched[fetched.length - 1].created_at
    }
  }, [founderId])

  const createPost = useCallback(
    async (row: {
      content_type: 'text' | 'image' | 'video'
      text_content?: string | null
      media_url?: string | null
    }) => {
      if (!user) return null

      const { data, error: insertError } = await supabase
        .from('posts')
        .insert({
          founder_id: user.id,
          content_type: row.content_type,
          text_content: row.text_content ?? null,
          media_url: row.media_url ?? null,
        })
        .select(POST_SELECT)
        .single()

      if (insertError) {
        setError(insertError.message)
        return null
      }

      const post = data as unknown as PostWithAuthor
      setPosts((prev) => [post, ...prev])
      return post
    },
    [user],
  )

  const deletePost = useCallback(async (postId: string) => {
    const { error: deleteError } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    setPosts((prev) => prev.filter((p) => p.id !== postId))
  }, [])

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setNewPostCount(0)
    cursorRef.current = null

    const { data, error: fetchError } = await queryPosts(founderId)

    if (fetchError) {
      setError(fetchError.message)
      setIsLoading(false)
      return
    }

    const fetched = (data ?? []) as unknown as PostWithAuthor[]
    setPosts(fetched)
    setHasMore(fetched.length === FEED_PAGE_SIZE)
    if (fetched.length > 0) {
      cursorRef.current = fetched[fetched.length - 1].created_at
    }
    setIsLoading(false)
  }, [founderId])

  const showNewPosts = useCallback(() => {
    setNewPostCount(0)
    refetch()
  }, [refetch])

  // Realtime subscription for new posts
  useEffect(() => {
    const channel = supabase
      .channel(`posts-realtime-${founderId ?? 'global'}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload) => {
          const newPost = payload.new as PostWithAuthor
          // Don't duplicate posts we just created
          if (newPost.founder_id !== user?.id) {
            // If filtering by founder, only count posts from that founder
            if (!founderId || newPost.founder_id === founderId) {
              setNewPostCount((c) => c + 1)
            }
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id, founderId])

  return {
    posts,
    isLoading,
    error,
    hasMore,
    newPostCount,
    loadMore,
    createPost,
    deletePost,
    refetch,
    showNewPosts,
  }
}
