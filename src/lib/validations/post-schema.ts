import { z } from 'zod/v4'

import {
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_VIDEO_HOSTS,
  MAX_POST_IMAGE_SIZE,
} from '@/lib/constants'

const textPostSchema = z.object({
  contentType: z.literal('text'),
  textContent: z
    .string()
    .min(1, 'Say something — even "we pivot daily" counts')
    .max(2000, 'Keep it under 2000 characters'),
})

const imagePostSchema = z.object({
  contentType: z.literal('image'),
  textContent: z
    .string()
    .max(2000, 'Keep the caption under 2000 characters')
    .optional()
    .or(z.literal('')),
  imageFile: z
    .instanceof(File)
    .refine(
      (f) => f.size <= MAX_POST_IMAGE_SIZE,
      'Image must be under 10MB',
    )
    .refine(
      (f) => ACCEPTED_IMAGE_TYPES.includes(f.type),
      'Must be JPEG, PNG, WebP, or GIF',
    ),
})

const videoPostSchema = z.object({
  contentType: z.literal('video'),
  textContent: z
    .string()
    .max(2000, 'Keep the caption under 2000 characters')
    .optional()
    .or(z.literal('')),
  mediaUrl: z
    .string()
    .url('Enter a valid URL')
    .refine(
      (url) => {
        try {
          const hostname = new URL(url).hostname
          return ACCEPTED_VIDEO_HOSTS.some((host) => hostname.includes(host))
        } catch {
          return false
        }
      },
      'Only YouTube, Vimeo, and Loom links are supported',
    ),
})

export const createPostSchema = z.discriminatedUnion('contentType', [
  textPostSchema,
  imagePostSchema,
  videoPostSchema,
])

export type CreatePostData = z.infer<typeof createPostSchema>
