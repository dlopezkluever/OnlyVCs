import { describe, it, expect } from 'vitest'
import { formatCurrency } from '@/lib/format'

// ═════════════════════════════════════════════════════════════════════
// 1. NORMAL EXPECTED INPUTS
// ═════════════════════════════════════════════════════════════════════

describe('formatCurrency — normal values', () => {
  it('formats small amounts as plain dollars', () => {
    expect(formatCurrency(1)).toBe('$1')
    expect(formatCurrency(50)).toBe('$50')
    expect(formatCurrency(500)).toBe('$500')
    expect(formatCurrency(999)).toBe('$999')
  })

  it('formats thousands with K suffix', () => {
    expect(formatCurrency(1_000)).toBe('$1K')
    expect(formatCurrency(5_000)).toBe('$5K')
    expect(formatCurrency(25_000)).toBe('$25K')
    expect(formatCurrency(100_000)).toBe('$100K')
    expect(formatCurrency(500_000)).toBe('$500K')
    expect(formatCurrency(999_000)).toBe('$999K')
  })

  it('formats millions with M suffix and one decimal', () => {
    expect(formatCurrency(1_000_000)).toBe('$1.0M')
    expect(formatCurrency(1_500_000)).toBe('$1.5M')
    expect(formatCurrency(5_000_000)).toBe('$5.0M')
    expect(formatCurrency(10_000_000)).toBe('$10.0M')
    expect(formatCurrency(100_000_000)).toBe('$100.0M')
  })
})

// ═════════════════════════════════════════════════════════════════════
// 2. EDGE CASES — BOUNDARY VALUES
// ═════════════════════════════════════════════════════════════════════

describe('formatCurrency — boundary transitions', () => {
  it('$0 stays in plain dollar format', () => {
    expect(formatCurrency(0)).toBe('$0')
  })

  it('$999 → $1,000 transitions from plain to K', () => {
    expect(formatCurrency(999)).toBe('$999')
    expect(formatCurrency(1_000)).toBe('$1K')
  })

  it('$999,999 → $1,000,000 transitions from K to M', () => {
    expect(formatCurrency(999_999)).toBe('$1000K')
    expect(formatCurrency(1_000_000)).toBe('$1.0M')
  })

  it('rounds thousands down (no decimal on K)', () => {
    expect(formatCurrency(1_500)).toBe('$2K')
    expect(formatCurrency(1_499)).toBe('$1K')
  })

  it('shows one decimal precision on M', () => {
    expect(formatCurrency(1_250_000)).toBe('$1.3M')
    expect(formatCurrency(1_240_000)).toBe('$1.2M')
    expect(formatCurrency(2_999_999)).toBe('$3.0M')
  })
})

// ═════════════════════════════════════════════════════════════════════
// 3. INVALID / UNUSUAL INPUTS
// ═════════════════════════════════════════════════════════════════════

describe('formatCurrency — unusual inputs', () => {
  it('handles negative numbers (falls through to plain dollar)', () => {
    expect(formatCurrency(-1)).toBe('$-1')
    expect(formatCurrency(-500)).toBe('$-500')
  })

  it('handles fractional amounts under 1000', () => {
    expect(formatCurrency(99.99)).toBe('$99.99')
    expect(formatCurrency(0.5)).toBe('$0.5')
  })

  it('handles very large amounts (billions)', () => {
    expect(formatCurrency(1_000_000_000)).toBe('$1000.0M')
  })
})
