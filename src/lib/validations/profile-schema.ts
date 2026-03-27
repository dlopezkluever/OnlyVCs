import { z } from 'zod/v4'

export const founderProfileEditSchema = z.object({
  startupName: z
    .string()
    .min(1, 'Every great startup needs a name')
    .max(100, 'Keep it under 100 characters'),
  tagline: z
    .string()
    .max(160, 'Keep your tagline under 160 characters')
    .optional()
    .or(z.literal('')),
  industries: z
    .array(z.string())
    .min(1, 'Pick at least one industry')
    .max(5, "Let's not get greedy — max 5"),
  fundingStage: z.enum(['pre-seed', 'seed', 'series-a', 'series-b+'], {
    error: 'Where are you on the journey?',
  }),
  targetRaise: z
    .number({ error: 'How much are you looking for?' })
    .min(1000, 'Minimum raise is $1,000')
    .max(100_000_000, 'Even we have limits — $100M max'),
  displayName: z
    .string()
    .max(100, 'Keep it under 100 characters')
    .optional()
    .or(z.literal('')),
})

export type FounderProfileEdit = z.infer<typeof founderProfileEditSchema>

export const vcProfileEditSchema = z
  .object({
    fundName: z
      .string()
      .min(1, 'Your fund needs a name')
      .max(100, 'Keep it under 100 characters'),
    investmentThesis: z
      .string()
      .max(1000, 'Keep your thesis under 1000 characters')
      .optional()
      .or(z.literal('')),
    checkSizeMin: z
      .number({ error: 'What is your minimum check?' })
      .min(0, 'Check size cannot be negative'),
    checkSizeMax: z
      .number({ error: 'What is your maximum check?' })
      .min(0, 'Check size cannot be negative'),
    location: z
      .string()
      .max(100, 'Location must be under 100 characters')
      .optional()
      .or(z.literal('')),
    displayName: z
      .string()
      .max(100, 'Keep it under 100 characters')
      .optional()
      .or(z.literal('')),
  })
  .refine((data) => data.checkSizeMax >= data.checkSizeMin, {
    message: 'Max check must be greater than or equal to min',
    path: ['checkSizeMax'],
  })

export type VcProfileEdit = z.infer<typeof vcProfileEditSchema>
