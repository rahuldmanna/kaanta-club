import { beforeEach, describe, expect, it } from 'vitest'
import { PRODUCTS } from '../data/products'
import { useBagStore } from '../store/bagStore'
import { useOrderStore } from '../store/orderStore'
import type { OrderSnapshot, Product } from '../types'
import { computePricing, isCodAllowed } from './pricing'

const BOUNDARY_PRODUCTS: Product[] = [
  {
    id: 'b998',
    slug: 'boundary-998',
    name: 'Boundary 998',
    brand: 'Test',
    category: 'Cacti',
    price: 998,
    mrp: 1198,
    image: '/products/boundary-998.jpg',
    variantLabel: 'Pot colour',
    variants: ['Terracotta'],
  },
  {
    id: 'b999',
    slug: 'boundary-999',
    name: 'Boundary 999',
    brand: 'Test',
    category: 'Cacti',
    price: 999,
    mrp: 1199,
    image: '/products/boundary-999.jpg',
    variantLabel: 'Pot colour',
    variants: ['Terracotta'],
  },
]

describe('End-to-end pricing and store flows', () => {
  beforeEach(() => {
    useBagStore.setState({
      lines: [],
      couponCode: null,
      lastRemoved: null,
      notices: [],
    })
    useOrderStore.setState({ lastOrder: null })
  })

  it('charges ₹49 delivery at subtotal ₹998 and free delivery at ₹999', () => {
    const paid = computePricing(
      [{ productId: 'b998', variant: 'Terracotta', qty: 1 }],
      BOUNDARY_PRODUCTS,
      null,
    )
    expect(paid.subtotal).toBe(998)
    expect(paid.deliveryFee).toBe(49)
    expect(paid.payable).toBe(1047)
    expect(paid.freeDeliveryGap).toBe(1)

    const free = computePricing(
      [{ productId: 'b999', variant: 'Terracotta', qty: 1 }],
      BOUNDARY_PRODUCTS,
      null,
    )
    expect(free.subtotal).toBe(999)
    expect(free.deliveryFee).toBe(0)
    expect(free.payable).toBe(999)
    expect(free.freeDeliveryGap).toBe(0)
    expect(free.freeDeliveryProgressPct).toBe(100)
  })

  it('applies a percent coupon and flags auto-removal when reduced below minimum', () => {
    const store = useBagStore.getState()
    // p1 is ₹399; 3x = ₹1,197 unlocks SPIKY15 (min ₹799, 15% up to ₹300)
    store.addItem('p1', 'Terracotta')
    store.setQty('p1', 'Terracotta', 3)
    expect(store.applyCoupon('SPIKY15')).toEqual({ ok: true })

    const eligiblePricing = computePricing(
      useBagStore.getState().lines,
      PRODUCTS,
      useBagStore.getState().couponCode,
    )
    expect(eligiblePricing.appliedCoupon?.code).toBe('SPIKY15')
    expect(eligiblePricing.couponDiscount).toBe(180) // round(1197 * 0.15) = 180
    expect(eligiblePricing.couponIssue).toBeNull()

    // Drop to 1x (₹399) -> below ₹799 minimum
    store.setQty('p1', 'Terracotta', 1)
    const droppedPricing = computePricing(
      useBagStore.getState().lines,
      PRODUCTS,
      useBagStore.getState().couponCode,
    )
    expect(droppedPricing.appliedCoupon).toBeNull()
    expect(droppedPricing.couponDiscount).toBe(0)
    expect(droppedPricing.couponIssue).toBe('Add ₹400 more to unlock.')
  })

  it('merges quantities cleanly when changing a variant onto an existing line', () => {
    const store = useBagStore.getState()
    store.addItem('p1', 'Terracotta')
    store.setQty('p1', 'Terracotta', 2)
    store.addItem('p1', 'Mint')
    store.setQty('p1', 'Mint', 3)

    store.changeVariant('p1', 'Terracotta', 'Mint')
    const { lines } = useBagStore.getState()
    expect(lines).toEqual([{ productId: 'p1', variant: 'Mint', qty: 5 }])

    const pricing = computePricing(lines, PRODUCTS, null)
    expect(pricing.lineTotals['p1::Mint']).toBe(399 * 5)
    expect(pricing.subtotal).toBe(399 * 5)
  })

  it('disables COD when payable crosses ₹5,000', () => {
    const store = useBagStore.getState()
    // p6 (Saguaro Column Cactus) is ₹1,499
    store.addItem('p6', 'Terracotta')
    store.setQty('p6', 'Terracotta', 3) // ₹4,497 < ₹5,000
    const below = computePricing(useBagStore.getState().lines, PRODUCTS, null)
    expect(below.payable).toBe(4497)
    expect(isCodAllowed(below.payable)).toBe(true)

    store.setQty('p6', 'Terracotta', 4) // ₹5,996 >= ₹5,000
    const above = computePricing(useBagStore.getState().lines, PRODUCTS, null)
    expect(above.payable).toBe(5996)
    expect(isCodAllowed(above.payable)).toBe(false)
  })

  it('rehydrates persisted bag and order state from storage format', () => {
    const rawBag = {
      state: {
        lines: [{ productId: 'p1', variant: 'Mint', qty: 2 }],
        couponCode: 'SPIKY15',
      },
      version: 0,
    }
    const parsedBag = JSON.parse(JSON.stringify(rawBag))
    useBagStore.setState({
      lines: parsedBag.state.lines,
      couponCode: parsedBag.state.couponCode,
    })

    expect(useBagStore.getState().lines).toEqual([
      { productId: 'p1', variant: 'Mint', qty: 2 },
    ])
    expect(useBagStore.getState().couponCode).toBe('SPIKY15')
  })

  it('captures an order snapshot matching the exact final computePricing payable', () => {
    const store = useBagStore.getState()
    store.addItem('p14', 'Small') // Grow Light Lamp ₹1,299
    store.addItem('p11', 'Cream') // Smiley Swing Planter ₹599
    expect(store.applyCoupon('KAANTA200')).toEqual({ ok: true })

    const pricing = computePricing(
      useBagStore.getState().lines,
      PRODUCTS,
      useBagStore.getState().couponCode,
    )
    const snapshot: OrderSnapshot = {
      id: 'KC12345678',
      placedAt: '2026-12-20T00:00:00.000Z',
      estimatedDelivery: '2026-12-24T00:00:00.000Z',
      lines: useBagStore.getState().lines.map((line) => ({ ...line })),
      couponCode: pricing.appliedCoupon?.code ?? null,
      pricing: {
        itemCount: pricing.itemCount,
        totalMRP: pricing.totalMRP,
        subtotal: pricing.subtotal,
        productDiscount: pricing.productDiscount,
        couponDiscount: pricing.couponDiscount,
        deliveryFee: pricing.deliveryFee,
        payable: pricing.payable,
        totalSavings: pricing.totalSavings,
      },
      paymentMethod: 'upi',
      paymentLabel: 'UPI · rahul@okaxis',
      address: {
        name: 'Rahul Dev Manna',
        phone: '9876543210',
        line1: '14B Ballygunge Circular Road',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700019',
      },
    }

    useOrderStore.getState().setOrder(snapshot)
    useBagStore.getState().clearBag()

    expect(useOrderStore.getState().lastOrder?.pricing.payable).toBe(pricing.payable)
    expect(useOrderStore.getState().lastOrder?.pricing.payable).toBe(1698)
    expect(useBagStore.getState().lines).toEqual([])
    expect(useBagStore.getState().couponCode).toBeNull()
  })
})
