import { describe, it, expect } from 'vitest'
import { getSliderLabel, parseManualInput, clampToMax } from '@/components/offers/investment-slider'

// ═════════════════════════════════════════════════════════════════════
// 1. SATIRICAL LABEL THRESHOLDS
// ═════════════════════════════════════════════════════════════════════

describe('getSliderLabel — satirical label thresholds', () => {
  it('returns empty string for $0', () => {
    expect(getSliderLabel(0)).toBe('')
  })

  it('returns empty string below the lowest threshold ($10K)', () => {
    expect(getSliderLabel(9_999)).toBe('')
  })

  it('returns first label at exactly $10K', () => {
    expect(getSliderLabel(10_000)).toBe('Just curious 👀')
  })

  it('stays on first label between $10K and $50K', () => {
    expect(getSliderLabel(25_000)).toBe('Just curious 👀')
    expect(getSliderLabel(49_999)).toBe('Just curious 👀')
  })

  it('transitions to second label at $50K', () => {
    expect(getSliderLabel(50_000)).toBe('Warming up 🔥')
  })

  it('transitions to third label at $100K', () => {
    expect(getSliderLabel(100_000)).toBe('You have my attention 💸')
  })

  it('transitions to fourth label at $250K', () => {
    expect(getSliderLabel(250_000)).toBe("Let's talk numbers")
  })

  it('transitions to fifth label at $500K', () => {
    expect(getSliderLabel(500_000)).toBe("I can't stop thinking about your TAM")
  })

  it('transitions to final label at $1M', () => {
    expect(getSliderLabel(1_000_000)).toBe('Just take my Sand Hill Road parking spot')
  })

  it('stays on final label for amounts far above $1M', () => {
    expect(getSliderLabel(50_000_000)).toBe('Just take my Sand Hill Road parking spot')
    expect(getSliderLabel(100_000_000)).toBe('Just take my Sand Hill Road parking spot')
  })
})

// ═════════════════════════════════════════════════════════════════════
// 2. MANUAL INPUT PARSING
// ═════════════════════════════════════════════════════════════════════

describe('parseManualInput — strip non-digits and parse', () => {
  it('parses plain digits', () => {
    expect(parseManualInput('500000')).toBe(500_000)
  })

  it('strips commas from formatted numbers', () => {
    expect(parseManualInput('1,000,000')).toBe(1_000_000)
  })

  it('strips dollar sign', () => {
    expect(parseManualInput('$250000')).toBe(250_000)
  })

  it('strips mixed non-numeric characters', () => {
    expect(parseManualInput('$1,234,567.89')).toBe(123_456_789)
  })

  it('returns 0 for empty string', () => {
    expect(parseManualInput('')).toBe(0)
  })

  it('returns 0 for string with no digits', () => {
    expect(parseManualInput('abc')).toBe(0)
    expect(parseManualInput('$,.')).toBe(0)
  })

  it('handles leading zeros', () => {
    expect(parseManualInput('007')).toBe(7)
  })

  it('handles single digit', () => {
    expect(parseManualInput('5')).toBe(5)
  })
})

// ═════════════════════════════════════════════════════════════════════
// 3. CLAMP TO MAX (back-to-slider behavior)
// ═════════════════════════════════════════════════════════════════════

describe('clampToMax — clamp value when returning to slider', () => {
  const MAX = 1_000_000

  it('returns value unchanged when within range', () => {
    expect(clampToMax(500_000, MAX)).toBe(500_000)
  })

  it('returns value unchanged when exactly at max', () => {
    expect(clampToMax(MAX, MAX)).toBe(MAX)
  })

  it('clamps value to max when it exceeds range', () => {
    expect(clampToMax(5_000_000, MAX)).toBe(MAX)
  })

  it('returns 0 unchanged', () => {
    expect(clampToMax(0, MAX)).toBe(0)
  })

  it('works with a small maxAmount', () => {
    expect(clampToMax(100, 50)).toBe(50)
    expect(clampToMax(50, 50)).toBe(50)
    expect(clampToMax(25, 50)).toBe(25)
  })
})
