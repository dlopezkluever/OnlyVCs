import { z } from 'zod/v4'

// ── Step 1: Investment Amount ──

export const stepInvestmentSchema = z.object({
  amount: z
    .number({ error: 'How much are you putting in?' })
    .int('Whole dollars only')
    .min(1, "You can't invest nothing")
    .max(100_000_000, 'Even we have limits — $100M max'),
})

// ── Step 2: Deal Structure (discriminated union) ──

const equitySchema = z.object({
  dealType: z.literal('equity'),
  equity_percent: z
    .number({ error: 'How much equity?' })
    .min(0.01, 'Must be greater than 0%')
    .max(100, 'Cannot exceed 100%'),
})

const cashEquityHybridSchema = z.object({
  dealType: z.literal('cash-equity-hybrid'),
  cash_amount: z
    .number({ error: 'Cash portion required' })
    .int()
    .min(1, 'Cash amount must be positive'),
  equity_percent: z
    .number({ error: 'Equity portion required' })
    .min(0.01, 'Must be greater than 0%')
    .max(100, 'Cannot exceed 100%'),
})

const royaltySchema = z.object({
  dealType: z.literal('royalty'),
  revenue_share_percent: z
    .number({ error: 'Revenue share % required' })
    .min(0.01, 'Must be greater than 0%')
    .max(100, 'Cannot exceed 100%'),
  repayment_cap: z
    .number({ error: 'Repayment cap required' })
    .int()
    .min(1, 'Repayment cap must be positive'),
})

const contingentSchema = z.object({
  dealType: z.literal('contingent'),
  milestone_description: z
    .string()
    .min(1, 'Describe the milestone')
    .max(500, 'Keep it under 500 characters'),
  trigger_condition: z
    .string()
    .min(1, 'What triggers payout?')
    .max(500, 'Keep it under 500 characters'),
})

const safeSchema = z.object({
  dealType: z.literal('safe'),
  valuation_cap: z
    .number({ error: 'Valuation cap required' })
    .int()
    .min(1, 'Valuation cap must be positive'),
  discount_rate: z
    .number({ error: 'Discount rate required' })
    .min(0, 'Cannot be negative')
    .max(100, 'Cannot exceed 100%'),
})

const convertibleSchema = z.object({
  dealType: z.literal('convertible'),
  valuation_cap: z
    .number({ error: 'Valuation cap required' })
    .int()
    .min(1, 'Valuation cap must be positive'),
  discount_rate: z
    .number({ error: 'Discount rate required' })
    .min(0, 'Cannot be negative')
    .max(100, 'Cannot exceed 100%'),
})

export const stepDealStructureSchema = z.discriminatedUnion('dealType', [
  equitySchema,
  cashEquityHybridSchema,
  royaltySchema,
  contingentSchema,
  safeSchema,
  convertibleSchema,
])

// ── Step 3: Meeting Proposal (all optional) ──

export const stepMeetingSchema = z.object({
  meetingSlots: z
    .array(z.string().min(1))
    .max(3, 'Maximum 3 time slots')
    .default([]),
  meetingLocation: z
    .string()
    .max(200, 'Keep location under 200 characters')
    .optional()
    .or(z.literal('')),
  personalNote: z
    .string()
    .max(1000, 'Keep your DM slide under 1000 characters')
    .optional()
    .or(z.literal('')),
})

// ── Combined form type ──

// Note: The full form shape is a flat intersection used by react-hook-form.
// Step validation uses form.trigger(OFFER_STEP_FIELDS[step]) to validate
// only the current step's fields. The discriminated union for dealType
// is validated in step 2 via a custom trigger approach.

export type OfferFormData = {
  // Step 1
  amount: number
  // Step 2
  dealType: 'equity' | 'cash-equity-hybrid' | 'royalty' | 'contingent' | 'safe' | 'convertible'
  equity_percent?: number
  cash_amount?: number
  repayment_cap?: number
  revenue_share_percent?: number
  milestone_description?: string
  trigger_condition?: string
  valuation_cap?: number
  discount_rate?: number
  // Step 3
  meetingSlots: string[]
  meetingLocation?: string
  personalNote?: string
}

// Fields to validate per step (for form.trigger())
export const OFFER_STEP_FIELDS: (keyof OfferFormData)[][] = [
  ['amount'],
  ['dealType'], // Deal type fields validated via stepDealStructureSchema manually
  ['meetingSlots', 'meetingLocation', 'personalNote'],
  [], // Review step — no new fields
]
