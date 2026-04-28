import { AuthSession, CustomerProfile, InvestigatorProfile } from './auth-types'

const STORAGE_KEYS = {
  USER_ROLE: 'claimlens_user_role',
  CUSTOMER_PROFILE: 'claimlens_customer_profile',
  INVESTIGATOR_PROFILE: 'claimlens_investigator_profile',
  AUTH_SESSION: 'claimlens_auth_session',
}

export const authUtils = {
  // Save customer profile
  saveCustomerProfile: (profile: CustomerProfile) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_PROFILE, JSON.stringify(profile))
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, 'customer')
    localStorage.setItem(
      STORAGE_KEYS.AUTH_SESSION,
      JSON.stringify({
        isAuthenticated: true,
        role: 'customer',
        profile,
      })
    )
  },

  // Save investigator profile
  saveInvestigatorProfile: (profile: InvestigatorProfile) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(STORAGE_KEYS.INVESTIGATOR_PROFILE, JSON.stringify(profile))
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, 'investigator')
    localStorage.setItem(
      STORAGE_KEYS.AUTH_SESSION,
      JSON.stringify({
        isAuthenticated: true,
        role: 'investigator',
        profile,
      })
    )
  },

  // Get current auth session
  getAuthSession: (): AuthSession => {
    if (typeof window === 'undefined') {
      return { isAuthenticated: false, role: null, profile: null }
    }
    const session = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION)
    if (!session) {
      return { isAuthenticated: false, role: null, profile: null }
    }
    try {
      return JSON.parse(session)
    } catch {
      return { isAuthenticated: false, role: null, profile: null }
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const session = authUtils.getAuthSession()
    return session.isAuthenticated
  },

  // Get current user role
  getUserRole: (): 'customer' | 'investigator' | null => {
    const session = authUtils.getAuthSession()
    return session.role
  },

  // Logout user
  logout: () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEYS.CUSTOMER_PROFILE)
    localStorage.removeItem(STORAGE_KEYS.INVESTIGATOR_PROFILE)
    localStorage.removeItem(STORAGE_KEYS.USER_ROLE)
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION)
  },

  // Get customer profile
  getCustomerProfile: (): CustomerProfile | null => {
    if (typeof window === 'undefined') return null
    const profile = localStorage.getItem(STORAGE_KEYS.CUSTOMER_PROFILE)
    if (!profile) return null
    try {
      return JSON.parse(profile)
    } catch {
      return null
    }
  },

  // Get investigator profile
  getInvestigatorProfile: (): InvestigatorProfile | null => {
    if (typeof window === 'undefined') return null
    const profile = localStorage.getItem(STORAGE_KEYS.INVESTIGATOR_PROFILE)
    if (!profile) return null
    try {
      return JSON.parse(profile)
    } catch {
      return null
    }
  },
}

// Validation utilities
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^[0-9]{10}$/
  return phoneRegex.test(phone.replace(/\D/g, ''))
}

export const validateDateOfBirth = (dob: string): boolean => {
  const date = new Date(dob)
  const age = new Date().getFullYear() - date.getFullYear()
  return age >= 18 && age <= 120
}

export const validateOTP = (otp: string): boolean => {
  // In mock mode, any 6-digit OTP is valid
  return /^\d{6}$/.test(otp)
}

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `${cleaned.substring(0, 5)}-${cleaned.substring(5)}`
  }
  return phone
}

export const generateMockUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}
