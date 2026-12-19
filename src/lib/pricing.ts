import { COUPONS } from '../data/coupons'
import type { BagLine, Coupon, Product } from '../types'
import { formatDate, formatINR } from './format'

export const FREE_DELIVERY_THRESHOLD = 999
export const STANDARD_DELIVERY_FEE = 49
export const COD_LIMIT = 5000

export interface CouponEvaluation {
  eligible: boolean
  reason?: string
  discount: number
}

export function getLineKey(productId: string, variant: string): string {
  return `${productId}::${variant}`
}

export interface PricingSummary {
  itemCount: number
  totalMRP: number
  subtotal: number
  productDiscount: number
  couponDiscount: number
  deliveryFee: number
  payable: number
  totalSavings: number
  freeDeliveryGap: number
  freeDeliveryProgressPct: number
  lineTotals: Record<string, number>
  appliedCoupon: Coupon | null
  couponIssue: string | null
}

export function evaluateCoupon(
  coupon: Coupon,
  subtotal: number,
  now: Date = new Date(),
): CouponEvaluation {
  const safeSubtotal = Math.max(0, Math.round(subtotal))
  const expiryTime = new Date(coupon.expiresAt).getTime()

  if (Number.isNaN(expiryTime) || expiryTime < now.getTime()) {
    return {
      eligible: false,
      reason: `This coupon wilted on ${formatDate(coupon.expiresAt)}.`,
      discount: 0,
    }
  }

  if (safeSubtotal < coupon.minOrder) {
    const gap = Math.round(coupon.minOrder - safeSubtotal)
    return {
      eligible: false,
      reason: `Add ${formatINR(gap)} more to unlock.`,
      discount: 0,
    }
  }

  if (coupon.type === 'percent') {
    const raw = Math.round((safeSubtotal * coupon.value) / 100)
    const capped = coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw
    return {
      eligible: true,
      discount: Math.min(capped, safeSubtotal),
    }
  }

  return {
    eligible: true,
    discount: Math.min(Math.round(coupon.value), safeSubtotal),
  }
}

export function computePricing(
  lines: BagLine[],
  products: Product[],
  couponCode: string | null = null,
  now: Date = new Date(),
  coupons: Coupon[] = COUPONS,
): PricingSummary {
  const productMap = new Map(products.map((product) => [product.id, product]))

  let itemCount = 0
  let totalMRP = 0
  let subtotal = 0
  const lineTotals: Record<string, number> = {}

  for (const line of lines) {
    if (line.qty <= 0) continue
    const product = productMap.get(line.productId)
    if (!product) continue

    const qty = Math.round(line.qty)
    const lineTotal = Math.round(product.price) * qty
    const key = getLineKey(line.productId, line.variant)
    lineTotals[key] = (lineTotals[key] ?? 0) + lineTotal

    itemCount += qty
    totalMRP += Math.round(product.mrp) * qty
    subtotal += lineTotal
  }

  const productDiscount = Math.max(0, totalMRP - subtotal)
  const deliveryFee =
    itemCount === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE
  const freeDeliveryGap =
    itemCount === 0 ? 0 : Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
  const freeDeliveryProgressPct =
    itemCount === 0 ? 0 : Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100))

  let appliedCoupon: Coupon | null = null
  let couponDiscount = 0
  let couponIssue: string | null = null

  const normalizedCode = couponCode?.trim().toUpperCase()
  if (normalizedCode) {
    const found = coupons.find((c) => c.code.toUpperCase() === normalizedCode)
    if (!found) {
      couponIssue = 'Coupon code not found.'
    } else {
      const evaluation = evaluateCoupon(found, subtotal, now)
      if (evaluation.eligible) {
        appliedCoupon = found
        couponDiscount = evaluation.discount
      } else {
        couponIssue = evaluation.reason ?? 'This coupon cannot be applied.'
      }
    }
  }

  const payable = Math.max(0, subtotal - couponDiscount + deliveryFee)
  const totalSavings = productDiscount + couponDiscount

  return {
    itemCount,
    totalMRP,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    payable,
    totalSavings,
    freeDeliveryGap,
    freeDeliveryProgressPct,
    lineTotals,
    appliedCoupon,
    couponIssue,
  }
}

export function isCodAllowed(payable: number): boolean {
  return payable < COD_LIMIT
}
