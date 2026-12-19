import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { COUPONS } from '../data/coupons'
import { PRODUCTS } from '../data/products'
import { computePricing, evaluateCoupon } from '../lib/pricing'
import type { BagLine, ToastNotice } from '../types'

export const MIN_QTY = 1
export const MAX_QTY = 10

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}

function getSafeStorage(): StateStorage {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage
  }
  return noopStorage
}

function clampQty(qty: number): number {
  return Math.min(MAX_QTY, Math.max(MIN_QTY, Math.round(qty)))
}

function lineKey(productId: string, variant: string): string {
  return `${productId}::${variant}`
}

let noticeCounter = 0

function nextNoticeId(): string {
  noticeCounter += 1
  return `notice-${Date.now()}-${noticeCounter}`
}

export interface RemovedLineSnapshot {
  line: BagLine
  index: number
}

export interface ApplyCouponResult {
  ok: boolean
  error?: string
}

export interface BagState {
  lines: BagLine[]
  couponCode: string | null
  lastRemoved: RemovedLineSnapshot | null
  notices: ToastNotice[]
  addItem: (productId: string, variant: string) => void
  setQty: (productId: string, variant: string, qty: number) => void
  removeItem: (productId: string, variant: string) => void
  undoRemove: () => void
  changeVariant: (productId: string, oldVariant: string, newVariant: string) => void
  applyCoupon: (code: string) => ApplyCouponResult
  removeCoupon: () => void
  clearBag: () => void
  pushNotice: (notice: Omit<ToastNotice, 'id'>) => string
  dismissNotice: (id: string) => void
}

export const useBagStore = create<BagState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      lastRemoved: null,
      notices: [],

      addItem: (productId, variant) =>
        set((state) => {
          const targetKey = lineKey(productId, variant)
          const existingIndex = state.lines.findIndex(
            (line) => lineKey(line.productId, line.variant) === targetKey,
          )

          if (existingIndex === -1) {
            return { lines: [...state.lines, { productId, variant, qty: 1 }] }
          }

          const nextLines = state.lines.map((line, idx) =>
            idx === existingIndex ? { ...line, qty: clampQty(line.qty + 1) } : line,
          )
          return { lines: nextLines }
        }),

      setQty: (productId, variant, qty) =>
        set((state) => {
          const targetKey = lineKey(productId, variant)
          const clamped = clampQty(qty)
          const nextLines = state.lines.map((line) =>
            lineKey(line.productId, line.variant) === targetKey
              ? { ...line, qty: clamped }
              : line,
          )
          return { lines: nextLines }
        }),

      removeItem: (productId, variant) =>
        set((state) => {
          const targetKey = lineKey(productId, variant)
          const index = state.lines.findIndex(
            (line) => lineKey(line.productId, line.variant) === targetKey,
          )
          if (index === -1) return state

          const line = state.lines[index]
          const nextLines = state.lines.filter((_, idx) => idx !== index)
          return {
            lines: nextLines,
            lastRemoved: { line: { ...line }, index },
          }
        }),

      undoRemove: () =>
        set((state) => {
          if (!state.lastRemoved) return state

          const { line: restored, index } = state.lastRemoved
          const restoredKey = lineKey(restored.productId, restored.variant)
          const existingIndex = state.lines.findIndex(
            (line) => lineKey(line.productId, line.variant) === restoredKey,
          )

          if (existingIndex !== -1) {
            const nextLines = state.lines.map((line, idx) =>
              idx === existingIndex
                ? { ...line, qty: clampQty(line.qty + restored.qty) }
                : line,
            )
            return { lines: nextLines, lastRemoved: null }
          }

          const insertAt = Math.min(Math.max(0, index), state.lines.length)
          const nextLines = [
            ...state.lines.slice(0, insertAt),
            { ...restored },
            ...state.lines.slice(insertAt),
          ]
          return { lines: nextLines, lastRemoved: null }
        }),

      changeVariant: (productId, oldVariant, newVariant) =>
        set((state) => {
          if (oldVariant === newVariant) return state

          const oldKey = lineKey(productId, oldVariant)
          const newKey = lineKey(productId, newVariant)
          const sourceIndex = state.lines.findIndex(
            (line) => lineKey(line.productId, line.variant) === oldKey,
          )
          if (sourceIndex === -1) return state

          const targetIndex = state.lines.findIndex(
            (line) => lineKey(line.productId, line.variant) === newKey,
          )
          const sourceLine = state.lines[sourceIndex]

          if (targetIndex === -1) {
            const nextLines = state.lines.map((line, idx) =>
              idx === sourceIndex ? { ...line, variant: newVariant } : line,
            )
            return { lines: nextLines }
          }

          // Merge quantities into the existing target line and drop the old line.
          const nextLines = state.lines
            .map((line, idx) =>
              idx === targetIndex
                ? { ...line, qty: clampQty(line.qty + sourceLine.qty) }
                : line,
            )
            .filter((_, idx) => idx !== sourceIndex)

          return { lines: nextLines }
        }),

      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase()
        if (!normalized) {
          return { ok: false, error: 'Enter a coupon code.' }
        }

        const coupon = COUPONS.find((item) => item.code.toUpperCase() === normalized)
        if (!coupon) {
          return { ok: false, error: 'No such coupon. Check the spelling.' }
        }

        const { subtotal } = computePricing(get().lines, PRODUCTS, null)
        const evaluation = evaluateCoupon(coupon, subtotal)
        if (!evaluation.eligible) {
          return { ok: false, error: evaluation.reason ?? 'This coupon cannot be applied.' }
        }

        set({ couponCode: coupon.code })
        return { ok: true }
      },

      removeCoupon: () => set({ couponCode: null }),

      clearBag: () => set({ lines: [], couponCode: null, lastRemoved: null }),

      pushNotice: (notice) => {
        const id = nextNoticeId()
        set((state) => ({
          notices: [...state.notices, { ...notice, id }],
        }))
        return id
      },

      dismissNotice: (id) =>
        set((state) => ({
          notices: state.notices.filter((notice) => notice.id !== id),
        })),
    }),
    {
      name: 'kaanta-bag',
      storage: createJSONStorage(getSafeStorage),
      partialize: (state) => ({
        lines: state.lines,
        couponCode: state.couponCode,
      }),
    },
  ),
)
