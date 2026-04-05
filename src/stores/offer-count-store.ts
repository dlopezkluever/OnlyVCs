import { create } from 'zustand'

interface OfferCountState {
  pendingCount: number
  setPendingCount: (count: number) => void
}

export const useOfferCountStore = create<OfferCountState>()((set) => ({
  pendingCount: 0,
  setPendingCount: (count) => set({ pendingCount: count }),
}))
