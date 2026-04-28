'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { AuthSession } from './auth-types'
import { authUtils } from './auth-utils'

interface AuthContextType {
  session: AuthSession
  isLoading: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession>({
    isAuthenticated: false,
    role: null,
    profile: null,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load session from localStorage on mount
    const loadedSession = authUtils.getAuthSession()
    setSession(loadedSession)
    setIsLoading(false)
  }, [])

  const logout = () => {
    authUtils.logout()
    setSession({
      isAuthenticated: false,
      role: null,
      profile: null,
    })
  }

  return (
    <AuthContext.Provider value={{ session, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
