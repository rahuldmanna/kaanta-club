import { useMemo } from 'react'
import { PRODUCTS } from '../data/products'
import { computePricing, type PricingSummary } from '../lib/pricing'
import { useBagStore } from '../store/bagStore'

export function usePricing(): PricingSummary {
  const lines = useBagStore((state) => state.lines)
  const couponCode = useBagStore((state) => state.couponCode)

  return useMemo(() => computePricing(lines, PRODUCTS, couponCode), [lines, couponCode])
}
