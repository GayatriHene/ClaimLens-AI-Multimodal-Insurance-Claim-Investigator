'use client'

import { MapPin, Shield, Calendar } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Claim } from '@/lib/types'

interface CustomerProfileSummaryCardProps {
  customerId: string
  claims: Claim[]
}

export function CustomerProfileSummaryCard({ customerId, claims }: CustomerProfileSummaryCardProps) {
  const totalClaims = claims.length
  const approvedClaims = claims.filter((c) => c.status === 'approved').length
  const rejectedClaims = claims.filter((c) => c.status === 'rejected').length
  const fraudFlags = claims.filter((c) => c.riskLevel === 'high').length

  const latestClaim = claims.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))[0]
  const approvalRate = totalClaims > 0 ? Math.round((approvedClaims / totalClaims) * 100) : 0

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">Customer {customerId.split('-')[1]}</p>
                <p className="text-sm text-muted-foreground">{customerId}</p>
              </div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground mb-1">Approval Rate</p>
              <p className="text-2xl font-bold">{approvalRate}%</p>
              <p className="text-xs text-muted-foreground mt-1">{approvedClaims} of {totalClaims}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground mb-1">Fraud Flags</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{fraudFlags}</p>
              <p className="text-xs text-muted-foreground mt-1">High risk claims</p>
            </div>
          </div>

          {/* Risk Assessment */}
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-muted-foreground mb-2">Risk Assessment</p>
            <p className="text-sm font-medium">
              {fraudFlags === 0 ? 'Low Risk' : fraudFlags === 1 ? 'Medium Risk' : 'High Risk'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {fraudFlags === 0 && 'No fraud indicators detected'}
              {fraudFlags === 1 && '1 claim flagged for review'}
              {fraudFlags > 1 && `${fraudFlags} claims flagged - requires investigation`}
            </p>
          </div>

          {/* Latest Claim */}
          {latestClaim && (
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground mb-2">Latest Claim</p>
              <p className="text-sm font-medium">{latestClaim.claimType}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {latestClaim.createdAt?.toLocaleDateString()}
              </div>
            </div>
          )}

          {/* Location Summary */}
          {latestClaim?.location && (
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Location</p>
                  <p className="text-sm font-medium">{latestClaim.location.address}</p>
                  {latestClaim.location.landmark && (
                    <p className="text-xs text-muted-foreground mt-1">{latestClaim.location.landmark}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
