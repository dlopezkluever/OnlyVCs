import { useCallback, useEffect, useState } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'
import type { CommentWithAuthor } from '@/types/post.types'

const COMMENT_SELECT =
  '*, profiles!comments_user_id_fkey(id, display_name, avatar_url, role)'

export function useComments(postId: string) {
  const user = useAuthStore((s) => s.user)
  const [comments, setComments] = useState<CommentWithAuthor[]>([])
  const [previewComments, setPreviewComments] = useState<CommentWithAuthor[]>([])
  const [commentCount, setCommentCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initial fetch: count + preview
  useEffect(() => {
    let cancelled = false

    async function load() {
      // Fetch count
      const { count } = await supabase
        .from('comments')
        .select('id', { count: 'exact', head: true })
        .eq('post_id', postId)

      if (cancelled) return
      if (count !== null) setCommentCount(count)

      // Fetch 2 most recent top-level comments for preview
      const { data } = await supabase
        .from('comments')
        .select(COMMENT_SELECT)
        .eq('post_id', postId)
        .is('parent_id', null)
        .order('created_at', { ascending: false })
        .limit(2)

      if (cancelled) return
      if (data) {
        setPreviewComments(
          (data as unknown as CommentWithAuthor[]).reverse(),
        )
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [postId])

  const fetchComments = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('comments')
      .select(COMMENT_SELECT)
      .eq('post_id', postId)
      .order('created_at', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
      setIsLoading(false)
      return
    }

    const all = (data ?? []) as unknown as CommentWithAuthor[]

    // Organize into threads
    const topLevel: CommentWithAuthor[] = []
    const repliesMap = new Map<string, CommentWithAuthor[]>()

    for (const comment of all) {
      if (comment.parent_id === null) {
        topLevel.push({ ...comment, replies: [] })
      } else {
        const existing = repliesMap.get(comment.parent_id) ?? []
        existing.push(comment)
        repliesMap.set(comment.parent_id, existing)
      }
    }

    for (const parent of topLevel) {
      parent.replies = repliesMap.get(parent.id) ?? []
    }

    setComments(topLevel)
    setCommentCount(all.length)
    setIsLoading(false)
  }, [postId])

  const refreshPreview = useCallback(async () => {
    const { data } = await supabase
      .from('comments')
      .select(COMMENT_SELECT)
      .eq('post_id', postId)
      .is('parent_id', null)
      .order('created_at', { ascending: false })
      .limit(2)

    if (data) {
      setPreviewComments(
        (data as unknown as CommentWithAuthor[]).reverse(),
      )
    }
  }, [postId])

  const addComment = useCallback(
    async (content: string, parentId?: string) => {
      if (!user) return null

      const { data, error: insertError } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: user.id,
          parent_id: parentId ?? null,
          content,
        })
        .select(COMMENT_SELECT)
        .single()

      if (insertError) {
        setError(insertError.message)
        return null
      }

      const newComment = data as unknown as CommentWithAuthor
      setCommentCount((c) => c + 1)

      if (parentId) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === parentId
              ? { ...c, replies: [...(c.replies ?? []), newComment] }
              : c,
          ),
        )
      } else {
        setComments((prev) => [...prev, { ...newComment, replies: [] }])
      }

      refreshPreview()
      return newComment
    },
    [postId, user, refreshPreview],
  )

  const deleteComment = useCallback(
    async (commentId: string) => {
      const { error: deleteError } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)

      if (deleteError) {
        setError(deleteError.message)
        return
      }

      setComments((prev) => {
        const filtered = prev.filter((c) => c.id !== commentId)
        return filtered.map((c) => ({
          ...c,
          replies: (c.replies ?? []).filter((r) => r.id !== commentId),
        }))
      })
      setCommentCount((c) => Math.max(0, c - 1))
      refreshPreview()
    },
    [refreshPreview],
  )

  return {
    comments,
    previewComments,
    commentCount,
    isLoading,
    error,
    fetchComments,
    addComment,
    deleteComment,
  }
}
