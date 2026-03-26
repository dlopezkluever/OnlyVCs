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
