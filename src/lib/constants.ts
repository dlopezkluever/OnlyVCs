export const APP_NAME = 'OnlyVCs'

export const SLIDER_LABELS = [
  { amount: 10_000, label: 'Just curious 👀' },
  { amount: 50_000, label: 'Warming up 🔥' },
  { amount: 100_000, label: 'You have my attention 💸' },
  { amount: 250_000, label: "Let's talk numbers" },
  { amount: 500_000, label: "I can't stop thinking about your TAM" },
  { amount: 1_000_000, label: 'Just take my Sand Hill Road parking spot' },
] as const

export const DEAL_TYPES = [
  'equity',
  'cash-equity-hybrid',
  'royalty',
  'contingent',
  'safe',
  'convertible',
] as const

export const FUNDING_STAGES = [
  'pre-seed',
  'seed',
  'series-a',
  'series-b+',
] as const

export const REACTION_TYPES = ['interested', 'bullish', 'watching'] as const

export const REACTION_EMOJI = {
  interested: '💸',
  bullish: '🚀',
  watching: '👀',
} as const

export const CONTENT_TYPES = ['text', 'image', 'video'] as const

export const ROLES = ['founder', 'vc'] as const

export const INDUSTRIES = [
  // Standard industries
  { label: 'SaaS', category: 'standard' as const },
  { label: 'Fintech', category: 'standard' as const },
  { label: 'HealthTech', category: 'standard' as const },
  { label: 'AI/ML', category: 'standard' as const },
  { label: 'EdTech', category: 'standard' as const },
  { label: 'CleanTech/Climate', category: 'standard' as const },
  { label: 'Biotech', category: 'standard' as const },
  { label: 'Cybersecurity', category: 'standard' as const },
  { label: 'E-Commerce/D2C', category: 'standard' as const },
  { label: 'PropTech', category: 'standard' as const },
  { label: 'FoodTech', category: 'standard' as const },
  { label: 'DevTools/Infra', category: 'standard' as const },
  { label: 'Gaming', category: 'standard' as const },
  { label: 'Media/Entertainment', category: 'standard' as const },
  { label: 'Logistics/Supply Chain', category: 'standard' as const },
  // Satirical industries
  { label: 'AI Wrapper', category: 'satirical' as const },
  { label: 'Uber for X', category: 'satirical' as const },
  { label: 'Vibe-Coded', category: 'satirical' as const },
  { label: 'Web4', category: 'satirical' as const },
  { label: 'Blockchain (Again)', category: 'satirical' as const },
  { label: 'Tokenized Everything', category: 'satirical' as const },
  { label: 'Metaverse Pivot', category: 'satirical' as const },
] as const

export type Industry = (typeof INDUSTRIES)[number]
export type IndustryCategory = Industry['category']

export const MAX_AVATAR_SIZE = 5 * 1024 * 1024 // 5MB
export const MAX_COVER_SIZE = 10 * 1024 * 1024 // 10MB
export const MAX_POST_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB
export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

export const FEED_PAGE_SIZE = 10

export const ACCEPTED_VIDEO_HOSTS = [
  'youtube.com',
  'youtu.be',
  'vimeo.com',
  'loom.com',
] as const
