import { describe, it, expect } from 'vitest'
import { DEAL_TYPE_CONFIG } from '@/components/offers/deal-type-tile'
import { DEAL_TYPES } from '@/lib/constants'

// ═════════════════════════════════════════════════════════════════════
// 1. DEAL TYPE CONFIG — STRUCTURE INTEGRITY
// ═════════════════════════════════════════════════════════════════════

describe('DEAL_TYPE_CONFIG — completeness', () => {
  it('has exactly 6 deal types', () => {
    expect(DEAL_TYPE_CONFIG).toHaveLength(6)
  })

  it('covers every deal type from DEAL_TYPES constant', () => {
    const configValues = DEAL_TYPE_CONFIG.map((d) => d.value)
    for (const dt of DEAL_TYPES) {
      expect(configValues).toContain(dt)
    }
  })

  it('has no extra values beyond DEAL_TYPES', () => {
    const configValues = DEAL_TYPE_CONFIG.map((d) => d.value)
    for (const v of configValues) {
      expect((DEAL_TYPES as readonly string[]).includes(v)).toBe(true)
    }
  })
})

describe('DEAL_TYPE_CONFIG — uniqueness', () => {
  it('has unique values (no duplicate deal types)', () => {
    const values = DEAL_TYPE_CONFIG.map((d) => d.value)
    expect(new Set(values).size).toBe(values.length)
  })

  it('has unique labels', () => {
    const labels = DEAL_TYPE_CONFIG.map((d) => d.label)
    expect(new Set(labels).size).toBe(labels.length)
  })

  it('has unique descriptions', () => {
    const descriptions = DEAL_TYPE_CONFIG.map((d) => d.description)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})

// ═════════════════════════════════════════════════════════════════════
// 2. DEAL TYPE CONFIG — REQUIRED FIELDS
// ═════════════════════════════════════════════════════════════════════

describe('DEAL_TYPE_CONFIG — each entry has required fields', () => {
  for (const deal of DEAL_TYPE_CONFIG) {
    describe(`"${deal.value}"`, () => {
      it('has a non-empty label', () => {
        expect(deal.label.length).toBeGreaterThan(0)
      })

      it('has a non-empty description', () => {
        expect(deal.description.length).toBeGreaterThan(0)
      })

      it('has an icon', () => {
        expect(deal.icon).toBeDefined()
        expect(['function', 'object'].includes(typeof deal.icon)).toBe(true)
      })
    })
  }
})

// ═════════════════════════════════════════════════════════════════════
// 3. DEAL TYPE CONFIG — SPECIFIC VALUES
// ═════════════════════════════════════════════════════════════════════

describe('DEAL_TYPE_CONFIG — expected labels and ordering', () => {
  it('maps equity → Equity', () => {
    const entry = DEAL_TYPE_CONFIG.find((d) => d.value === 'equity')
    expect(entry?.label).toBe('Equity')
  })

  it('maps cash-equity-hybrid → Cash + Equity', () => {
    const entry = DEAL_TYPE_CONFIG.find((d) => d.value === 'cash-equity-hybrid')
    expect(entry?.label).toBe('Cash + Equity')
  })

  it('maps safe → SAFE (uppercase)', () => {
    const entry = DEAL_TYPE_CONFIG.find((d) => d.value === 'safe')
    expect(entry?.label).toBe('SAFE')
  })

  it('maps convertible → Convertible', () => {
    const entry = DEAL_TYPE_CONFIG.find((d) => d.value === 'convertible')
    expect(entry?.label).toBe('Convertible')
  })

  it('maps royalty → Royalty', () => {
    const entry = DEAL_TYPE_CONFIG.find((d) => d.value === 'royalty')
    expect(entry?.label).toBe('Royalty')
  })

  it('maps contingent → Contingent', () => {
    const entry = DEAL_TYPE_CONFIG.find((d) => d.value === 'contingent')
    expect(entry?.label).toBe('Contingent')
  })
})
