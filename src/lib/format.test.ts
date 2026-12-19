import { describe, expect, it } from 'vitest'
import { discountPercent, formatDate, formatDateTime, formatINR } from './format'

describe('formatINR', () => {
  it('formats common whole-rupee amounts in en-IN locale', () => {
    expect(formatINR(1299)).toBe('₹1,299')
    expect(formatINR(12499)).toBe('₹12,499')
    expect(formatINR(0)).toBe('₹0')
    expect(formatINR(3999)).toBe('₹3,999')
  })

  it('rounds fractional values to whole rupees', () => {
    expect(formatINR(1299.4)).toBe('₹1,299')
    expect(formatINR(1299.6)).toBe('₹1,300')
  })
})

describe('formatDate', () => {
  it('formats an ISO date string in en-IN style', () => {
    expect(formatDate('2026-12-15T12:00:00.000Z')).toBe('15 Dec 2026')
  })
})

describe('formatDateTime', () => {
  it('includes both date and time components', () => {
    const formatted = formatDateTime('2026-12-15T10:30:00.000Z')
    expect(formatted).toContain('15 Dec 2026')
    expect(formatted).toMatch(/\d{1,2}:\d{2}/)
  })
})

describe('discountPercent', () => {
  it('computes rounded discount percentage', () => {
    expect(discountPercent(750, 1000)).toBe(25)
    expect(discountPercent(699, 999)).toBe(30)
  })

  it('returns 0 when price is not less than mrp or mrp is invalid', () => {
    expect(discountPercent(1000, 1000)).toBe(0)
    expect(discountPercent(1200, 1000)).toBe(0)
    expect(discountPercent(500, 0)).toBe(0)
  })
})
