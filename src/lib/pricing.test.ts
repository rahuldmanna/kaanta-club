import { describe, expect, it } from 'vitest'
import type { BagLine, Coupon, Product } from '../types'
import { formatDate } from './format'
import { computePricing, evaluateCoupon, isCodAllowed } from './pricing'

const NOW = new Date('2026-12-20T12:00:00.000Z')
const FUTURE = '2027-01-15T23:59:59.000Z'
const PAST = '2026-12-19T23:59:59.000Z'

const TEST_PRODUCTS: Product[] = [
  {
    id: 'a',
    slug: 'alpha',
    name: 'Alpha Cactus',
    brand: 'Test',
    category: 'Cacti',
    price: 999,
    mrp: 1299,
    image: '/products/alpha.jpg',
    variantLabel: 'Pot colour',
    variants: ['Terracotta'],
  },
  {
    id: 'b',
    slug: 'beta',
    name: 'Beta Cactus',
    brand: 'Test',
    category: 'Cacti',
    price: 998,
    mrp: 1198,
    image: '/products/beta.jpg',
    variantLabel: 'Pot colour',
    variants: ['Terracotta'],
  },
  {
    id: 'c',
    slug: 'gamma',
    name: 'Gamma Succulent',
    brand: 'Test',
    category: 'Succulents',
    price: 300,
    mrp: 450,
    image: '/products/gamma.jpg',
    variantLabel: 'Pot colour',
    variants: ['Mint'],
  },
  {
    id: 'd',
    slug: 'delta',
    name: 'Delta Pot',
    brand: 'Test',
    category: 'Pots',
    price: 2500,
    mrp: 3000,
    image: '/products/delta.jpg',
    variantLabel: 'Pot colour',
    variants: ['Black'],
  },
]

const TEST_COUPONS: Coupon[] = [
  {
    code: 'PCT15',
    title: '15% off up to ₹300',
    description: 'Test percent coupon.',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 500,
    expiresAt: FUTURE,
  },
  {
    code: 'FLAT500',
    title: 'Flat ₹500 off',
    description: 'Test flat coupon.',
    type: 'flat',
    value: 500,
    minOrder: 100,
    expiresAt: FUTURE,
  },
  {
    code: 'EXPIRED50',
    title: 'Flat ₹50 off',
    description: 'Test expired coupon.',
    type: 'flat',
    value: 50,
    minOrder: 0,
    expiresAt: PAST,
  },
]

describe('computePricing', () => {
  it('returns all zeros and delivery 0 for an empty bag', () => {
    const result = computePricing([], TEST_PRODUCTS, null, NOW, TEST_COUPONS)
    expect(result).toEqual({
      itemCount: 0,
      totalMRP: 0,
      subtotal: 0,
      productDiscount: 0,
      couponDiscount: 0,
      deliveryFee: 0,
      payable: 0,
      totalSavings: 0,
      freeDeliveryGap: 0,
      freeDeliveryProgressPct: 0,
      lineTotals: {},
      appliedCoupon: null,
      couponIssue: null,
    })
  })

  it('gives free delivery at subtotal 999 and charges ₹49 at 998', () => {
    const free = computePricing([{ productId: 'a', variant: 'Terracotta', qty: 1 }], TEST_PRODUCTS, null, NOW, TEST_COUPONS)
    expect(free.subtotal).toBe(999)
    expect(free.deliveryFee).toBe(0)
    expect(free.freeDeliveryGap).toBe(0)

    const paid = computePricing([{ productId: 'b', variant: 'Terracotta', qty: 1 }], TEST_PRODUCTS, null, NOW, TEST_COUPONS)
    expect(paid.subtotal).toBe(998)
    expect(paid.deliveryFee).toBe(49)
    expect(paid.freeDeliveryGap).toBe(1)
  })

  it('caps percent coupon discount at maxDiscount', () => {
    const result = computePricing(
      [{ productId: 'd', variant: 'Black', qty: 1 }],
      TEST_PRODUCTS,
      'PCT15',
      NOW,
      TEST_COUPONS,
    )
    // 15% of 2500 = 375, capped at 300
    expect(result.couponDiscount).toBe(300)
    expect(result.appliedCoupon?.code).toBe('PCT15')
    expect(result.couponIssue).toBeNull()
    expect(result.payable).toBe(2200)
  })

  it('applies exact rounded percent coupon discount when below cap', () => {
    const result = computePricing(
      [{ productId: 'a', variant: 'Terracotta', qty: 1 }],
      TEST_PRODUCTS,
      'PCT15',
      NOW,
      TEST_COUPONS,
    )
    // 15% of 999 = 149.85 -> 150
    expect(result.couponDiscount).toBe(150)
    expect(result.payable).toBe(999 - 150)
  })

  it('caps flat coupon discount at subtotal when coupon value exceeds subtotal', () => {
    const evaluation = evaluateCoupon(TEST_COUPONS[1], 300, NOW)
    expect(evaluation.eligible).toBe(true)
    expect(evaluation.discount).toBe(300)

    const result = computePricing(
      [{ productId: 'c', variant: 'Mint', qty: 1 }],
      TEST_PRODUCTS,
      'FLAT500',
      NOW,
      TEST_COUPONS,
    )
    expect(result.couponDiscount).toBe(300)
    expect(result.deliveryFee).toBe(49)
    expect(result.payable).toBe(49)
  })

  it('rejects expired coupons with wilted message', () => {
    const result = computePricing(
      [{ productId: 'a', variant: 'Terracotta', qty: 1 }],
      TEST_PRODUCTS,
      'EXPIRED50',
      NOW,
      TEST_COUPONS,
    )
    expect(result.appliedCoupon).toBeNull()
    expect(result.couponDiscount).toBe(0)
    expect(result.couponIssue).toBe(`This coupon wilted on ${formatDate(PAST)}.`)
  })

  it('reports the exact gap when minimum order is not met', () => {
    const result = computePricing(
      [{ productId: 'c', variant: 'Mint', qty: 1 }],
      TEST_PRODUCTS,
      'PCT15',
      NOW,
      TEST_COUPONS,
    )
    expect(result.appliedCoupon).toBeNull()
    expect(result.couponDiscount).toBe(0)
    expect(result.couponIssue).toBe('Add ₹200 more to unlock.')
  })

  it('handles unknown coupon codes cleanly', () => {
    const result = computePricing(
      [{ productId: 'a', variant: 'Terracotta', qty: 1 }],
      TEST_PRODUCTS,
      'NOPE999',
      NOW,
      TEST_COUPONS,
    )
    expect(result.appliedCoupon).toBeNull()
    expect(result.couponDiscount).toBe(0)
    expect(result.couponIssue).toBe('Coupon code not found.')
  })

  it('computes totalSavings as productDiscount + couponDiscount across multiple lines and quantities', () => {
    const lines: BagLine[] = [
      { productId: 'c', variant: 'Mint', qty: 2 }, // price 600, mrp 900
      { productId: 'a', variant: 'Terracotta', qty: 1 }, // price 999, mrp 1299
      { productId: 'missing-id', variant: 'Black', qty: 3 }, // ignored
    ]
    const result = computePricing(lines, TEST_PRODUCTS, 'PCT15', NOW, TEST_COUPONS)

    expect(result.itemCount).toBe(3)
    expect(result.totalMRP).toBe(2199)
    expect(result.subtotal).toBe(1599)
    expect(result.productDiscount).toBe(600)
    // 15% of 1599 = 239.85 -> 240
    expect(result.couponDiscount).toBe(240)
    expect(result.deliveryFee).toBe(0)
    expect(result.payable).toBe(1359)
    expect(result.totalSavings).toBe(840)
  })
})

describe('isCodAllowed', () => {
  it('allows COD below ₹5,000 and disallows at or above ₹5,000', () => {
    expect(isCodAllowed(4999)).toBe(true)
    expect(isCodAllowed(5000)).toBe(false)
    expect(isCodAllowed(5001)).toBe(false)
  })
})
