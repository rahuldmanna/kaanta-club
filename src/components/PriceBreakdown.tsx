import { formatINR } from '../lib/format'
import type { PricingSummary } from '../lib/pricing'

export interface PriceBreakdownProps {
  pricing: PricingSummary
}

export function PriceBreakdown({ pricing }: PriceBreakdownProps) {
  const isFreeDelivery = pricing.itemCount > 0 && pricing.deliveryFee === 0

  return (
    <dl className="flex flex-col gap-3 text-sm text-ink">
      <div className="flex items-center justify-between gap-4">
        <dt>Total MRP</dt>
        <dd className="font-mono font-medium">{formatINR(pricing.totalMRP)}</dd>
      </div>

      <div className="flex items-center justify-between gap-4">
        <dt>Discount on MRP</dt>
        <dd className="font-mono font-medium">−{formatINR(pricing.productDiscount)}</dd>
      </div>

      {pricing.appliedCoupon ? (
        <div className="flex items-center justify-between gap-4">
          <dt>Coupon discount ({pricing.appliedCoupon.code})</dt>
          <dd className="font-mono font-medium">−{formatINR(pricing.couponDiscount)}</dd>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-4">
        <dt>Delivery</dt>
        <dd className="font-mono font-medium">
          {isFreeDelivery ? (
            <span className="inline-block border-2 border-ink bg-lime px-2 py-0.5 text-xs font-medium uppercase leading-none text-ink">
              FREE
            </span>
          ) : (
            formatINR(pricing.deliveryFee)
          )}
        </dd>
      </div>

      <div className="flex items-center justify-between gap-4 border-t-[3px] border-ink pt-3 text-base font-extrabold">
        <dt>Amount payable</dt>
        <dd className="font-mono text-lg font-medium">{formatINR(pricing.payable)}</dd>
      </div>
    </dl>
  )
}
