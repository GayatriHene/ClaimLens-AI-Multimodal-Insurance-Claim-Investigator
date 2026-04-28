'use client'

import React from "react"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/useAuthStore'

export function AuthGuard({
  children,
  requiredRole,
}: {
  children: React.ReactNode
  requiredRole?: 'customer' | 'investigator'
}) {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    if (!user) {
      router.push('/')
      return
    }

    if (requiredRole && user.role !== requiredRole) {
      // Redirect to correct dashboard based on role
      if (user.role === 'customer') {
        router.push('/app/customer/dashboard')
      } else if (user.role === 'investigator') {
        router.push('/app/investigator/dashboard')
      }
    }
  }, [user, requiredRole, router])

  if (!user) {
    return null
  }

  if (requiredRole && user.role !== requiredRole) {
    return null
  }

  return <>{children}</>
}
