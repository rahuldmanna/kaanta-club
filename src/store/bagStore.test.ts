import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_QTY, MIN_QTY, useBagStore } from './bagStore'

describe('bagStore', () => {
  beforeEach(() => {
    useBagStore.setState({
      lines: [],
      couponCode: null,
      lastRemoved: null,
      notices: [],
    })
  })

  it('merges quantities and clamps to 10 when changing variant into an existing line', () => {
    const store = useBagStore.getState()
    store.addItem('p1', 'Terracotta')
    store.setQty('p1', 'Terracotta', 6)
    store.addItem('p1', 'Mint')
    store.setQty('p1', 'Mint', 7)

    store.changeVariant('p1', 'Terracotta', 'Mint')

    const { lines } = useBagStore.getState()
    expect(lines).toEqual([{ productId: 'p1', variant: 'Mint', qty: MAX_QTY }])
  })

  it('updates variant in place when the target variant does not exist', () => {
    const store = useBagStore.getState()
    store.addItem('p1', 'Terracotta')
    store.addItem('p2', 'Black')

    store.changeVariant('p1', 'Terracotta', 'Mustard')

    expect(useBagStore.getState().lines).toEqual([
      { productId: 'p1', variant: 'Mustard', qty: 1 },
      { productId: 'p2', variant: 'Black', qty: 1 },
    ])
  })

  it('clamps quantity between 1 and 10 on setQty and addItem', () => {
    const store = useBagStore.getState()
    store.addItem('p1', 'Terracotta')

    store.setQty('p1', 'Terracotta', 0)
    expect(useBagStore.getState().lines[0].qty).toBe(MIN_QTY)

    store.setQty('p1', 'Terracotta', -5)
    expect(useBagStore.getState().lines[0].qty).toBe(MIN_QTY)

    store.setQty('p1', 'Terracotta', 99)
    expect(useBagStore.getState().lines[0].qty).toBe(MAX_QTY)

    store.addItem('p1', 'Terracotta')
    expect(useBagStore.getState().lines[0].qty).toBe(MAX_QTY)
  })

  it('restores a removed line at the exact same index on undoRemove', () => {
    const store = useBagStore.getState()
    store.addItem('p1', 'Terracotta')
    store.addItem('p2', 'Mint')
    store.setQty('p2', 'Mint', 3)
    store.addItem('p3', 'Black')

    store.removeItem('p2', 'Mint')
    expect(useBagStore.getState().lines).toEqual([
      { productId: 'p1', variant: 'Terracotta', qty: 1 },
      { productId: 'p3', variant: 'Black', qty: 1 },
    ])
    expect(useBagStore.getState().lastRemoved).toEqual({
      line: { productId: 'p2', variant: 'Mint', qty: 3 },
      index: 1,
    })

    store.undoRemove()
    expect(useBagStore.getState().lines).toEqual([
      { productId: 'p1', variant: 'Terracotta', qty: 1 },
      { productId: 'p2', variant: 'Mint', qty: 3 },
      { productId: 'p3', variant: 'Black', qty: 1 },
    ])
    expect(useBagStore.getState().lastRemoved).toBeNull()
  })

  it('merges on undoRemove if the same key was re-added before undo', () => {
    const store = useBagStore.getState()
    store.addItem('p1', 'Terracotta')
    store.setQty('p1', 'Terracotta', 7)
    store.removeItem('p1', 'Terracotta')

    store.addItem('p1', 'Terracotta')
    store.setQty('p1', 'Terracotta', 5)
    store.undoRemove()

    expect(useBagStore.getState().lines).toEqual([
      { productId: 'p1', variant: 'Terracotta', qty: MAX_QTY },
    ])
    expect(useBagStore.getState().lastRemoved).toBeNull()
  })

  it('applies coupons case-insensitively and validates against current subtotal', () => {
    const store = useBagStore.getState()
    // p1 = ₹399, below SPIKY15 min ₹799
    store.addItem('p1', 'Terracotta')
    const tooLow = store.applyCoupon('spiky15')
    expect(tooLow.ok).toBe(false)
    expect(tooLow.error).toBe('Add ₹400 more to unlock.')
    expect(useBagStore.getState().couponCode).toBeNull()

    // 2x p1 = ₹798 (still ₹1 short), 3x p1 = ₹1,197 (eligible)
    store.setQty('p1', 'Terracotta', 3)
    const applied = store.applyCoupon('  spiky15 ')
    expect(applied).toEqual({ ok: true })
    expect(useBagStore.getState().couponCode).toBe('SPIKY15')

    const unknown = store.applyCoupon('FAKE123')
    expect(unknown).toEqual({ ok: false, error: 'Coupon code not found.' })

    store.clearBag()
    expect(useBagStore.getState().lines).toEqual([])
    expect(useBagStore.getState().couponCode).toBeNull()
  })
})
