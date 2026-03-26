export type Role = 'founder' | 'vc'

export type FundingStage = 'pre-seed' | 'seed' | 'series-a' | 'series-b+'

export type DealType =
  | 'equity'
  | 'cash-equity-hybrid'
  | 'royalty'
  | 'contingent'
  | 'safe'
  | 'convertible'

export type ContentType = 'text' | 'image' | 'video'

export type ReactionType = 'interested' | 'bullish' | 'watching'

export type OfferStatus = 'pending' | 'accepted' | 'declined'

export type OnboardingStatus = 'unauthenticated' | 'needs-onboarding' | 'onboarded'
