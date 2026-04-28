'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CustomerProfile {
  role: 'customer'
  fullName: string
  dateOfBirth?: string
  address?: string
  email?: string
  phoneNumber: string
  insuranceCompany?: string
  policyNumber?: string
}

export interface InvestigatorProfile {
  role: 'investigator'
  fullName: string
  email?: string
  investigatorId: string
  company?: string
  phoneNumber: string
}

export type UserProfile = CustomerProfile | InvestigatorProfile

export interface AuthStore {
  user: UserProfile | null
  isLoading: boolean
  setUser: (user: UserProfile) => void
  clearUser: () => void
  getUser: () => UserProfile | null
  isCustomer: () => boolean
  isInvestigator: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,

      setUser: (user: UserProfile) => {
        set({ user, isLoading: false })
      },

      clearUser: () => {
        set({ user: null, isLoading: false })
      },

      getUser: () => {
        return get().user
      },

      isCustomer: () => {
        return get().user?.role === 'customer'
      },

      isInvestigator: () => {
        return get().user?.role === 'investigator'
      },
    }),
    {
      name: 'claimlens-auth-store',
      storage: typeof window !== 'undefined' ? localStorage : undefined,
    }
  )
)
