'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Edit2 } from 'lucide-react'
import { CustomerProfile, InvestigatorProfile } from '@/lib/useAuthStore'

interface ProfileCardProps {
  profile: CustomerProfile | InvestigatorProfile | null
  isLoading?: boolean
  onEdit?: () => void
}

export function ProfileCard({ profile, isLoading = false, onEdit }: ProfileCardProps) {
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="h-8 bg-muted rounded animate-pulse" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
        </CardContent>
      </Card>
    )
  }

  if (!profile) {
    return null
  }

  const isCustomer = profile.role === 'customer'
  const initials = profile.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: 'easeOut' },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.2 },
    },
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      <Card className="w-full overflow-hidden border-2 border-primary/20">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 border-2 border-primary">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl">{profile.fullName}</CardTitle>
                <CardDescription>
                  {isCustomer ? 'Customer Profile' : 'Investigator Profile'}
                </CardDescription>
              </div>
            </div>
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                className="text-muted-foreground hover:text-foreground"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <motion.div
            className="space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Common Fields */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Phone</p>
                <p className="text-base font-semibold">{profile.phoneNumber || 'Not provided'}</p>
              </div>

              {isCustomer && (profile as CustomerProfile).email && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-base font-semibold">{(profile as CustomerProfile).email}</p>
                </div>
              )}

              {!isCustomer && (profile as InvestigatorProfile).email && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-base font-semibold">{(profile as InvestigatorProfile).email}</p>
                </div>
              )}
            </motion.div>

            <Separator />

            {/* Customer-Specific Fields */}
            {isCustomer && (
              <motion.div variants={itemVariants} className="space-y-4">
                {(profile as CustomerProfile).policyNumber && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Policy Number</p>
                    <p className="text-base font-semibold">
                      {(profile as CustomerProfile).policyNumber}
                    </p>
                  </div>
                )}

                {(profile as CustomerProfile).insuranceCompany && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Insurance Company</p>
                    <p className="text-base font-semibold">
                      {(profile as CustomerProfile).insuranceCompany}
                    </p>
                  </div>
                )}

                {(profile as CustomerProfile).dateOfBirth && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                    <p className="text-base font-semibold">
                      {new Date((profile as CustomerProfile).dateOfBirth!).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {(profile as CustomerProfile).address && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Address</p>
                    <p className="text-base font-semibold">{(profile as CustomerProfile).address}</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Investigator-Specific Fields */}
            {!isCustomer && (
              <motion.div variants={itemVariants} className="space-y-4">
                {(profile as InvestigatorProfile).investigatorId && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Investigator ID</p>
                    <p className="text-base font-semibold">
                      {(profile as InvestigatorProfile).investigatorId}
                    </p>
                  </div>
                )}

                {(profile as InvestigatorProfile).company && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Company</p>
                    <p className="text-base font-semibold">
                      {(profile as InvestigatorProfile).company}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
