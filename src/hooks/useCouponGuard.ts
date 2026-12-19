import { useEffect } from 'react'
import { COUPONS } from '../data/coupons'
import { formatINR } from '../lib/format'
import { useBagStore } from '../store/bagStore'
import { usePricing } from './usePricing'

export function useCouponGuard(): void {
  const couponCode = useBagStore((state) => state.couponCode)
  const removeCoupon = useBagStore((state) => state.removeCoupon)
  const pushNotice = useBagStore((state) => state.pushNotice)
  const pricing = usePricing()

  useEffect(() => {
    if (!couponCode || !pricing.couponIssue) return

    const normalized = couponCode.trim().toUpperCase()
    const coupon = COUPONS.find((item) => item.code.toUpperCase() === normalized)

    let message: string
    if (coupon && pricing.subtotal < coupon.minOrder) {
      message = `${coupon.code} removed: your bag is now below ${formatINR(coupon.minOrder)}.`
    } else {
      message = `${normalized} removed: ${pricing.couponIssue}`
    }

    removeCoupon()
    pushNotice({ message, tone: 'warning' })
  }, [couponCode, pricing.couponIssue, pricing.subtotal, pushNotice, removeCoupon])
}
