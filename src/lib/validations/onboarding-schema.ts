import { z } from 'zod/v4'

import {
  ACCEPTED_IMAGE_TYPES,
  MAX_AVATAR_SIZE,
  MAX_COVER_SIZE,
} from '@/lib/constants'

// ── Reusable file schemas ──

const avatarFileSchema = z
  .instanceof(File)
  .refine((f) => f.size <= MAX_AVATAR_SIZE, 'File must be under 5MB')
  .refine(
    (f) => ACCEPTED_IMAGE_TYPES.includes(f.type),
    'Must be JPEG, PNG, WebP, or GIF',
  )
  .optional()
  .nullable()

const coverFileSchema = z
  .instanceof(File)
  .refine((f) => f.size <= MAX_COVER_SIZE, 'File must be under 10MB')
  .refine(
    (f) => ACCEPTED_IMAGE_TYPES.includes(f.type),
    'Must be JPEG, PNG, or WebP',
  )
  .optional()
  .nullable()

// ── Founder Onboarding Schemas ──

export const founderStep1Schema = z.object({
  startupName: z
    .string()
    .min(1, 'Every great startup needs a name')
    .max(100, 'Keep it under 100 characters'),
  industries: z
    .array(z.string())
    .min(1, 'Pick at least one industry')
    .max(5, "Let's not get greedy — max 5"),
  fundingStage: z.enum(['pre-seed', 'seed', 'series-a', 'series-b+'], {
    error: 'Where are you on the journey?',
  }),
})

export const founderStep2Schema = z.object({
  avatarFile: avatarFileSchema,
  coverFile: coverFileSchema,
  tagline: z
    .string()
    .max(160, 'Keep your tagline under 160 characters')
    .optional()
    .or(z.literal('')),
})

export const founderStep3Schema = z.object({
  targetRaise: z
    .number({ error: 'How much are you looking for?' })
    .min(1000, 'Minimum raise is $1,000')
    .max(100_000_000, 'Even we have limits — $100M max'),
})

export const founderOnboardingSchema = founderStep1Schema
  .merge(founderStep2Schema)
  .merge(founderStep3Schema)

export type FounderOnboardingData = z.infer<typeof founderOnboardingSchema>

// Field names per step (for RHF trigger)
export const FOUNDER_STEP_FIELDS: (keyof FounderOnboardingData)[][] = [
  ['startupName', 'industries', 'fundingStage'],
  ['avatarFile', 'coverFile', 'tagline'],
  ['targetRaise'],
]

// ── VC Onboarding Schemas ──

export const vcStep1Schema = z
  .object({
    fundName: z
      .string()
      .min(1, 'Your fund needs a name')
      .max(100, 'Keep it under 100 characters'),
    checkSizeMin: z
      .number({ error: 'What is your minimum check?' })
      .min(0, 'Check size cannot be negative'),
    checkSizeMax: z
      .number({ error: 'What is your maximum check?' })
      .min(0, 'Check size cannot be negative'),
  })
  .refine((data) => data.checkSizeMax >= data.checkSizeMin, {
    message: 'Max check must be greater than or equal to min',
    path: ['checkSizeMax'],
  })

export const vcStep2Schema = z.object({
  investmentThesis: z
    .string()
    .max(1000, 'Keep your thesis under 1000 characters')
    .optional()
    .or(z.literal('')),
  location: z
    .string()
    .max(100, 'Location must be under 100 characters')
    .optional()
    .or(z.literal('')),
})

export const vcStep3Schema = z.object({
  avatarFile: avatarFileSchema,
})

export const vcOnboardingSchema = z
  .object({
    fundName: z.string().min(1).max(100),
    checkSizeMin: z.number().min(0),
    checkSizeMax: z.number().min(0),
    investmentThesis: z
      .string()
      .max(1000)
      .optional()
      .or(z.literal('')),
    location: z
      .string()
      .max(100)
      .optional()
      .or(z.literal('')),
    avatarFile: avatarFileSchema,
  })
  .refine((data) => data.checkSizeMax >= data.checkSizeMin, {
    message: 'Max check must be greater than or equal to min',
    path: ['checkSizeMax'],
  })

export type VcOnboardingData = z.infer<typeof vcOnboardingSchema>

// Field names per step (for RHF trigger)
export const VC_STEP_FIELDS: (keyof VcOnboardingData)[][] = [
  ['fundName', 'checkSizeMin', 'checkSizeMax'],
  ['investmentThesis', 'location'],
  ['avatarFile'],
]
