'use client'

import React from 'react'
import { Star, MessageCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Investigator } from '@/lib/types'

interface SelectedInvestigatorCardProps {
  investigator: Investigator
  assignmentReason?: string
}

export function SelectedInvestigatorCard({
  investigator,
  assignmentReason,
}: SelectedInvestigatorCardProps) {
  return (
    <Card className="border-primary/50 bg-primary/5">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">Your Selected Investigator</CardTitle>
            <CardDescription>This investigator will review your claim</CardDescription>
          </div>
          <Badge variant="outline">Selected</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Header - Avatar + Info */}
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
            {investigator.avatarUrl ? (
              <img
                src={investigator.avatarUrl || "/placeholder.svg"}
                alt={investigator.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-lg font-bold text-white">{investigator.name.charAt(0)}</span>
            )}
          </div>

          <div className="flex-1">
            <h4 className="font-semibold text-base">{investigator.name}</h4>
            <p className="text-sm text-muted-foreground">Claims Adjuster</p>

            {/* Rating */}
            <div className="flex items-center gap-1 mt-1">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(investigator.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium">{investigator.rating}</span>
              <span className="text-xs text-muted-foreground">({investigator.reviewCount.toLocaleString()} reviews)</span>
            </div>
          </div>
        </div>

        {/* Assignment Reason */}
        {assignmentReason === 'policy_opened' && (
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900 dark:text-blue-300">Policy Opening Investigator</p>
              <p className="text-blue-800 dark:text-blue-400 text-xs mt-0.5">
                {investigator.name} originally opened your policy and knows your account history.
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{investigator.approvalRate}%</p>
            <p className="text-xs text-muted-foreground">Approval Rate</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{investigator.yearsExperience}y</p>
            <p className="text-xs text-muted-foreground">Experience</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{investigator.fraudDetectionRate}%</p>
            <p className="text-xs text-muted-foreground">Fraud Detection</p>
          </div>
        </div>

        {/* Message CTA */}
        <Button variant="outline" className="w-full gap-2 bg-transparent">
          <MessageCircle className="w-4 h-4" />
          Message Investigator
        </Button>
      </CardContent>
    </Card>
  )
}
