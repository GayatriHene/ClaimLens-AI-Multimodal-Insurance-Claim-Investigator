'use client'

import { useState } from 'react'
import { Eye, Download } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Claim } from '@/lib/types'
import { ClaimStatusBadge } from './claim-status-badge'

interface CustomerClaimTabsProps {
  claims: Claim[]
  onViewClaim?: (claimId: string) => void
}

export function CustomerClaimTabs({ claims, onViewClaim }: CustomerClaimTabsProps) {
  const allClaims = claims
  const approvedClaims = claims.filter((c) => c.status === 'approved')
  const rejectedClaims = claims.filter((c) => c.status === 'rejected')
  const fraudFlaggedClaims = claims.filter((c) => c.riskLevel === 'high')

  const ClaimRow = ({ claim }: { claim: Claim }) => (
    <div className="p-4 border-b last:border-b-0 hover:bg-muted/50 transition-colors animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <p className="font-mono text-sm">{claim.id}</p>
            <ClaimStatusBadge status={claim.status} />
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            {claim.claimType} • Incident: {claim.accidentDate.toLocaleDateString()}
          </p>
          <div className="flex flex-wrap gap-2">
            {claim.status === 'approved' && claim.approvedAmount && (
              <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400">
                Approved: ${claim.approvedAmount.toLocaleString()}
              </span>
            )}
            {claim.riskLevel === 'high' && (
              <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400">
                Fraud Flagged
              </span>
            )}
            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
              Risk: {claim.riskLevel}
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewClaim?.(claim.id)}
          className="gap-1 bg-transparent"
        >
          <Eye className="w-4 h-4" />
          Open
        </Button>
      </div>
    </div>
  )

  return (
    <Tabs defaultValue="all" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="all">All ({allClaims.length})</TabsTrigger>
        <TabsTrigger value="approved">Approved ({approvedClaims.length})</TabsTrigger>
        <TabsTrigger value="rejected">Rejected ({rejectedClaims.length})</TabsTrigger>
        <TabsTrigger value="fraud">Fraud ({fraudFlaggedClaims.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="all">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Claims</CardTitle>
            <CardDescription>Complete claim history for this customer</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              {allClaims.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">No claims found</p>
                </div>
              ) : (
                <div>
                  {allClaims.map((claim) => (
                    <ClaimRow key={claim.id} claim={claim} />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="approved">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Approved Claims</CardTitle>
            <CardDescription>Successfully approved claims</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              {approvedClaims.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">No approved claims</p>
                </div>
              ) : (
                <div>
                  {approvedClaims.map((claim) => (
                    <ClaimRow key={claim.id} claim={claim} />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="rejected">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rejected Claims</CardTitle>
            <CardDescription>Rejected or ineligible claims</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              {rejectedClaims.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">No rejected claims</p>
                </div>
              ) : (
                <div>
                  {rejectedClaims.map((claim) => (
                    <ClaimRow key={claim.id} claim={claim} />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="fraud">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fraud Flagged</CardTitle>
            <CardDescription>Claims flagged for potential fraud</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              {fraudFlaggedClaims.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">No fraud flagged claims</p>
                </div>
              ) : (
                <div>
                  {fraudFlaggedClaims.map((claim) => (
                    <ClaimRow key={claim.id} claim={claim} />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
