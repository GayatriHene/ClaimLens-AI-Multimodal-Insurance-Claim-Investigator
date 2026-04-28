'use client'

import { useState } from 'react'
import { Eye, Search, Filter } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Link from 'next/link'
import { Claim } from '@/lib/types'
import { ClaimStatusBadge } from './claim-status-badge'

interface CustomerClaimHistoryCardProps {
  claims: Claim[]
  onViewClaim?: (claimId: string) => void
}

export function CustomerClaimHistoryCard({ claims, onViewClaim }: CustomerClaimHistoryCardProps) {
  const [searchId, setSearchId] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredClaims = claims.filter((claim) => {
    if (searchId && !claim.id.toLowerCase().includes(searchId.toLowerCase())) return false
    if (statusFilter !== 'all' && claim.status !== statusFilter) return false
    return true
  })

  const stats = [
    {
      label: 'Total Claims',
      value: claims.length,
      color: 'text-foreground',
    },
    {
      label: 'Approved',
      value: claims.filter((c) => c.status === 'approved').length,
      color: 'text-green-600',
    },
    {
      label: 'Rejected',
      value: claims.filter((c) => c.status === 'rejected').length,
      color: 'text-destructive',
    },
    {
      label: 'Under Review',
      value: claims.filter((c) => c.status === 'processing' || c.status === 'review').length,
      color: 'text-amber-600',
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Claim History</CardTitle>
        <CardDescription>View and manage all your submitted claims</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="p-3 rounded-lg bg-muted border border-border">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search claim ID..."
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="review">Under Review</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Claims List */}
        <div className="border rounded-lg overflow-hidden">
          {filteredClaims.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No claims found</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-4 hover:bg-muted/50 transition-colors animate-fade-in"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-medium text-sm">{claim.id}</p>
                        <ClaimStatusBadge status={claim.status} />
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {claim.claimType} • {claim.accidentDate.toLocaleDateString()}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {claim.status === 'approved' && (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400">
                            Approved
                          </span>
                        )}
                        {claim.status === 'rejected' && (
                          <span className="text-xs px-2 py-1 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400">
                            Rejected
                          </span>
                        )}
                        {claim.approvedAmount && (
                          <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
                            ${claim.approvedAmount.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <Link href={`/app/customer/claims/${claim.id}`}>
                      <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
