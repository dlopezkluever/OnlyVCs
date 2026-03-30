import type { Database } from './database.types'
import type { ReactionType } from './common.types'

type PostRow = Database['public']['Tables']['posts']['Row']
type CommentRow = Database['public']['Tables']['comments']['Row']

export interface PostAuthorFounder {
  startup_name: string
}

export interface PostAuthorProfile {
  id: string
  display_name: string | null
  avatar_url: string | null
  role: 'founder' | 'vc'
  founder_profiles: PostAuthorFounder | null
}

export interface PostWithAuthor extends PostRow {
  profiles: PostAuthorProfile
}

export type ReactionCounts = Record<ReactionType, number>

export type UserReactions = Record<ReactionType, boolean>

export interface CommentWithAuthor extends CommentRow {
  profiles: PostAuthorProfile
  replies?: CommentWithAuthor[]
}

export interface FeedPage {
  posts: PostWithAuthor[]
  nextCursor: string | null
}
