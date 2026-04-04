import { describe, it, expect } from 'vitest'
import {
  stepInvestmentSchema,
  stepDealStructureSchema,
  stepMeetingSchema,
  OFFER_STEP_FIELDS,
} from '@/lib/validations/offer-schema'

// ═════════════════════════════════════════════════════════════════════
// 1. STEP 1 — INVESTMENT AMOUNT SCHEMA
// ═════════════════════════════════════════════════════════════════════

describe('stepInvestmentSchema — amount validation', () => {
  // ── Normal inputs ──

  it('accepts a valid integer amount', () => {
    expect(stepInvestmentSchema.safeParse({ amount: 50_000 }).success).toBe(true)
  })

  it('accepts $1 (minimum valid)', () => {
    expect(stepInvestmentSchema.safeParse({ amount: 1 }).success).toBe(true)
  })

  it('accepts $100M (maximum valid)', () => {
    expect(stepInvestmentSchema.safeParse({ amount: 100_000_000 }).success).toBe(true)
  })

  it('accepts typical raise amounts', () => {
    expect(stepInvestmentSchema.safeParse({ amount: 250_000 }).success).toBe(true)
    expect(stepInvestmentSchema.safeParse({ amount: 1_000_000 }).success).toBe(true)
    expect(stepInvestmentSchema.safeParse({ amount: 10_000_000 }).success).toBe(true)
  })

  // ── Edge cases ──

  it('rejects $0 (must be positive)', () => {
    const result = stepInvestmentSchema.safeParse({ amount: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects negative amounts', () => {
    const result = stepInvestmentSchema.safeParse({ amount: -10_000 })
    expect(result.success).toBe(false)
  })

  it('rejects amounts above $100M', () => {
    const result = stepInvestmentSchema.safeParse({ amount: 100_000_001 })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer amounts', () => {
    const result = stepInvestmentSchema.safeParse({ amount: 50_000.50 })
    expect(result.success).toBe(false)
  })

  // ── Invalid inputs ──

  it('rejects missing amount', () => {
    const result = stepInvestmentSchema.safeParse({})
    expect(result.success).toBe(false)
  })

  it('rejects string amount', () => {
    const result = stepInvestmentSchema.safeParse({ amount: '50000' })
    expect(result.success).toBe(false)
  })

  it('rejects null amount', () => {
    const result = stepInvestmentSchema.safeParse({ amount: null })
    expect(result.success).toBe(false)
  })
})

// ═════════════════════════════════════════════════════════════════════
// 2. STEP 2 — DEAL STRUCTURE DISCRIMINATED UNION
// ═════════════════════════════════════════════════════════════════════

describe('stepDealStructureSchema — equity', () => {
  it('accepts valid equity deal', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'equity',
      equity_percent: 10,
    })
    expect(result.success).toBe(true)
  })

  it('accepts minimum equity (0.01%)', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'equity',
      equity_percent: 0.01,
    })
    expect(result.success).toBe(true)
  })

  it('accepts maximum equity (100%)', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'equity',
      equity_percent: 100,
    })
    expect(result.success).toBe(true)
  })

  it('rejects 0% equity', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'equity',
      equity_percent: 0,
    })
    expect(result.success).toBe(false)
  })

  it('rejects equity over 100%', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'equity',
      equity_percent: 101,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing equity_percent', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'equity',
    })
    expect(result.success).toBe(false)
  })
})

describe('stepDealStructureSchema — cash-equity-hybrid', () => {
  it('accepts valid hybrid deal', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'cash-equity-hybrid',
      cash_amount: 250_000,
      equity_percent: 5,
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing cash_amount', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'cash-equity-hybrid',
      equity_percent: 5,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing equity_percent', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'cash-equity-hybrid',
      cash_amount: 250_000,
    })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer cash amount', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'cash-equity-hybrid',
      cash_amount: 250_000.50,
      equity_percent: 5,
    })
    expect(result.success).toBe(false)
  })

  it('rejects zero cash amount', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'cash-equity-hybrid',
      cash_amount: 0,
      equity_percent: 5,
    })
    expect(result.success).toBe(false)
  })
})

describe('stepDealStructureSchema — royalty', () => {
  it('accepts valid royalty deal', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      revenue_share_percent: 3,
      repayment_cap: 500_000,
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing revenue_share_percent', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      repayment_cap: 500_000,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing repayment_cap', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      revenue_share_percent: 3,
    })
    expect(result.success).toBe(false)
  })

  it('rejects zero revenue share', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      revenue_share_percent: 0,
      repayment_cap: 500_000,
    })
    expect(result.success).toBe(false)
  })

  it('rejects revenue share over 100%', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      revenue_share_percent: 101,
      repayment_cap: 500_000,
    })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer repayment cap', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      revenue_share_percent: 3,
      repayment_cap: 500_000.99,
    })
    expect(result.success).toBe(false)
  })
})

describe('stepDealStructureSchema — contingent', () => {
  it('accepts valid contingent deal', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
      milestone_description: 'Reach 10K MAU',
      trigger_condition: 'Verified by analytics dashboard',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty milestone_description', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
      milestone_description: '',
      trigger_condition: 'Verified by analytics',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty trigger_condition', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
      milestone_description: 'Reach 10K MAU',
      trigger_condition: '',
    })
    expect(result.success).toBe(false)
  })

  it('rejects milestone_description over 500 chars', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
      milestone_description: 'x'.repeat(501),
      trigger_condition: 'Valid',
    })
    expect(result.success).toBe(false)
  })

  it('accepts milestone_description at exactly 500 chars', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
      milestone_description: 'x'.repeat(500),
      trigger_condition: 'Valid',
    })
    expect(result.success).toBe(true)
  })

  it('rejects trigger_condition over 500 chars', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
      milestone_description: 'Valid',
      trigger_condition: 'x'.repeat(501),
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing fields entirely', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'contingent',
    })
    expect(result.success).toBe(false)
  })
})

describe('stepDealStructureSchema — safe', () => {
  it('accepts valid SAFE deal', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 5_000_000,
      discount_rate: 20,
    })
    expect(result.success).toBe(true)
  })

  it('accepts 0% discount rate (floor)', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 5_000_000,
      discount_rate: 0,
    })
    expect(result.success).toBe(true)
  })

  it('accepts 100% discount rate (ceiling)', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 5_000_000,
      discount_rate: 100,
    })
    expect(result.success).toBe(true)
  })

  it('rejects negative discount rate', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 5_000_000,
      discount_rate: -1,
    })
    expect(result.success).toBe(false)
  })

  it('rejects discount rate over 100%', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 5_000_000,
      discount_rate: 101,
    })
    expect(result.success).toBe(false)
  })

  it('rejects zero valuation cap', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 0,
      discount_rate: 20,
    })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer valuation cap', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'safe',
      valuation_cap: 5_000_000.50,
      discount_rate: 20,
    })
    expect(result.success).toBe(false)
  })
})

describe('stepDealStructureSchema — convertible', () => {
  it('accepts valid convertible deal', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'convertible',
      valuation_cap: 10_000_000,
      discount_rate: 15,
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing valuation_cap', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'convertible',
      discount_rate: 15,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing discount_rate', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'convertible',
      valuation_cap: 10_000_000,
    })
    expect(result.success).toBe(false)
  })
})

// ── Discriminator-level validation ──

describe('stepDealStructureSchema — discriminator', () => {
  it('rejects unknown deal type', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'grant',
      some_field: 123,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing dealType entirely', () => {
    const result = stepDealStructureSchema.safeParse({
      equity_percent: 10,
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty object', () => {
    const result = stepDealStructureSchema.safeParse({})
    expect(result.success).toBe(false)
  })

  it('rejects equity fields on a royalty deal type', () => {
    const result = stepDealStructureSchema.safeParse({
      dealType: 'royalty',
      equity_percent: 10, // wrong field for royalty
    })
    expect(result.success).toBe(false)
  })
})

// ═════════════════════════════════════════════════════════════════════
// 3. STEP 3 — MEETING PROPOSAL SCHEMA
// ═════════════════════════════════════════════════════════════════════

describe('stepMeetingSchema — all-optional meeting fields', () => {
  // ── Normal inputs ──

  it('accepts empty object (all fields optional)', () => {
    const result = stepMeetingSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('accepts fully populated meeting data', () => {
    const result = stepMeetingSchema.safeParse({
      meetingSlots: ['2026-04-10T10:00', '2026-04-11T14:00'],
      meetingLocation: 'Sand Hill Road, Menlo Park',
      personalNote: 'Your TAM is irresistible',
    })
    expect(result.success).toBe(true)
  })

  it('accepts empty meetingSlots array', () => {
    const result = stepMeetingSchema.safeParse({ meetingSlots: [] })
    expect(result.success).toBe(true)
  })

  it('accepts a single meeting slot', () => {
    const result = stepMeetingSchema.safeParse({
      meetingSlots: ['2026-04-10T10:00'],
    })
    expect(result.success).toBe(true)
  })

  it('accepts 3 meeting slots (maximum)', () => {
    const result = stepMeetingSchema.safeParse({
      meetingSlots: ['2026-04-10T10:00', '2026-04-11T14:00', '2026-04-12T09:00'],
    })
    expect(result.success).toBe(true)
  })

  it('accepts empty string meetingLocation', () => {
    const result = stepMeetingSchema.safeParse({ meetingLocation: '' })
    expect(result.success).toBe(true)
  })

  it('accepts empty string personalNote', () => {
    const result = stepMeetingSchema.safeParse({ personalNote: '' })
    expect(result.success).toBe(true)
  })

  // ── Edge cases ──

  it('rejects more than 3 meeting slots', () => {
    const result = stepMeetingSchema.safeParse({
      meetingSlots: ['a', 'b', 'c', 'd'],
    })
    expect(result.success).toBe(false)
  })

  it('rejects meetingSlots containing empty strings', () => {
    const result = stepMeetingSchema.safeParse({
      meetingSlots: ['2026-04-10T10:00', ''],
    })
    expect(result.success).toBe(false)
  })

  it('rejects meetingLocation over 200 characters', () => {
    const result = stepMeetingSchema.safeParse({
      meetingLocation: 'x'.repeat(201),
    })
    expect(result.success).toBe(false)
  })

  it('accepts meetingLocation at exactly 200 characters', () => {
    const result = stepMeetingSchema.safeParse({
      meetingLocation: 'x'.repeat(200),
    })
    expect(result.success).toBe(true)
  })

  it('rejects personalNote over 1000 characters', () => {
    const result = stepMeetingSchema.safeParse({
      personalNote: 'x'.repeat(1001),
    })
    expect(result.success).toBe(false)
  })

  it('accepts personalNote at exactly 1000 characters', () => {
    const result = stepMeetingSchema.safeParse({
      personalNote: 'x'.repeat(1000),
    })
    expect(result.success).toBe(true)
  })
})

// ═════════════════════════════════════════════════════════════════════
// 4. OFFER_STEP_FIELDS MAPPING
// ═════════════════════════════════════════════════════════════════════

describe('OFFER_STEP_FIELDS — step-to-fields mapping', () => {
  it('has 4 entries (one per wizard step)', () => {
    expect(OFFER_STEP_FIELDS).toHaveLength(4)
  })

  it('step 0 validates only amount', () => {
    expect(OFFER_STEP_FIELDS[0]).toEqual(['amount'])
  })

  it('step 1 validates only dealType (conditional fields validated manually)', () => {
    expect(OFFER_STEP_FIELDS[1]).toEqual(['dealType'])
  })

  it('step 2 validates meeting fields', () => {
    expect(OFFER_STEP_FIELDS[2]).toEqual(['meetingSlots', 'meetingLocation', 'personalNote'])
  })

  it('step 3 (review) has no fields to validate', () => {
    expect(OFFER_STEP_FIELDS[3]).toEqual([])
  })
})
