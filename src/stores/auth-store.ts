import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { Role } from '@/types/common.types'

interface User {
  id: string
  email: string
}

interface AuthState {
  user: User | null
  role: Role | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setRole: (role: Role | null) => void
  setLoading: (isLoading: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      isLoading: true,

      setUser: (user) => set({ user }),
      setRole: (role) => set({ role }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, role: null, isLoading: false }),
    }),
    {
      name: 'onlyvcs-auth',
      partialize: (state) => ({
        user: state.user,
        role: state.role,
      }),
    },
  ),
)
