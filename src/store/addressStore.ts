import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import type { OrderAddress, SavedAddress } from '../types'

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

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Rahul Dev Manna',
    phone: '9876543210',
    line1: '14B Ballygunge Circular Road, Flat 3C',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '700019',
  },
  {
    id: 'addr-2',
    label: 'Studio',
    name: 'Rahul Dev Manna',
    phone: '9830011223',
    line1: '88 Indiranagar 100 Feet Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
  },
]

export interface AddressState {
  addresses: SavedAddress[]
  selectedId: string | null
  selectAddress: (id: string) => void
  addAddress: (address: OrderAddress, label?: string) => SavedAddress
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set) => ({
      addresses: DEFAULT_ADDRESSES,
      selectedId: DEFAULT_ADDRESSES[0].id,

      selectAddress: (id) =>
        set((state) => ({
          selectedId: state.addresses.some((addr) => addr.id === id) ? id : state.selectedId,
        })),

      addAddress: (address, label) => {
        const created: SavedAddress = {
          id: `addr-${Date.now()}`,
          label: label?.trim() || undefined,
          name: address.name.trim(),
          phone: address.phone.trim(),
          line1: address.line1.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          pincode: address.pincode.trim(),
        }
        set((state) => ({
          addresses: [...state.addresses, created],
          selectedId: created.id,
        }))
        return created
      },
    }),
    {
      name: 'kaanta-addresses',
      storage: createJSONStorage(getSafeStorage),
      partialize: (state) => ({
        addresses: state.addresses,
        selectedId: state.selectedId,
      }),
    },
  ),
)
