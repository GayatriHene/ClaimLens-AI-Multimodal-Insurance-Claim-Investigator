'use client'

import { useState, useEffect } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@/lib/useAuthStore'

export function HeaderUserProfile() {
  const user = useAuthStore((state) => state.user)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Show skeleton while hydrating from localStorage
  if (!isMounted || !user) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="w-8 h-8 rounded-full" />
        <div className="hidden sm:block">
          <Skeleton className="w-24 h-4 mb-1" />
          <Skeleton className="w-32 h-3" />
        </div>
      </div>
    )
  }

  // Generate initials from full name
  const getInitials = (fullName?: string, fallback?: string): string => {
    if (fullName) {
      return fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    if (fallback) {
      return fallback.slice(0, 2).toUpperCase()
    }
    return 'U'
  }

  // Determine display name
  const displayName = user.fullName || (user.role === 'investigator' ? 'Investigator' : 'User')

  // Determine display email with fallback
  const displayEmail = user.email || 'Email not provided'

  // Get initials
  const initials =
    user.role === 'investigator' && 'investigatorId' in user
      ? getInitials(user.fullName, user.investigatorId)
      : getInitials(user.fullName)

  return (
    <div className="flex items-center gap-2 hover:opacity-80 transition-opacity">
      <Avatar className="w-8 h-8">
        <AvatarImage src={undefined} />
        <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="text-sm hidden sm:block">
        <div className="font-medium max-w-xs truncate">{displayName}</div>
        <div className="text-xs text-muted-foreground max-w-xs truncate">{displayEmail}</div>
      </div>
    </div>
  )
}
