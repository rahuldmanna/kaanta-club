import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import type { OrderSnapshot } from '../types'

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

export interface OrderState {
  lastOrder: OrderSnapshot | null
  setOrder: (order: OrderSnapshot) => void
  clearOrder: () => void
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      lastOrder: null,
      setOrder: (order) => set({ lastOrder: order }),
      clearOrder: () => set({ lastOrder: null }),
    }),
    {
      name: 'kaanta-order',
      storage: createJSONStorage(getSafeStorage),
      partialize: (state) => ({
        lastOrder: state.lastOrder,
      }),
    },
  ),
)
