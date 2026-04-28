'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Activity, FileText } from 'lucide-react'
import { AppLayout } from '@/components/app-layout'
import { ClaimsTable } from '@/components/claims-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getCustomerClaims } from '@/lib/api'
import { useAuthStore } from '@/lib/useAuthStore'
import { mockCurrentUser } from '@/lib/mock-data'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/customer/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims', href: '/app/customer/claims', icon: <FileText className="w-5 h-5" />, badge: 3, spacing: true, activeColor: 'primary' as const },
  { label: 'New Claim', href: '/app/customer/claims/new', icon: <Plus className="w-5 h-5" />, spacing: true, activeColor: 'accent' as const },
]

function ClaimsPageContent() {
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [claims, setClaims] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    async function fetchClaims() {
      try {
        setIsLoading(true)
        console.log('[CLAIMS PAGE] Fetching customer claims from API...')
        const claimsData = await getCustomerClaims()
        console.log('[CLAIMS PAGE] Received claims:', claimsData)
        setClaims(claimsData)
        setError(null)
      } catch (err) {
        console.error('[CLAIMS PAGE] Error fetching claims:', err)
        setError('Failed to load claims. Please try again.')
        setClaims([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchClaims()
  }, [])

  const filteredClaims = statusFilter === 'all'
    ? claims
    : claims.filter((c) => c.status === statusFilter)

  return (
    <AppLayout user={user || mockCurrentUser} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-700">Loading your claims...</p>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Claims</h1>
            <p className="text-muted-foreground mt-1">View and manage all your insurance claims</p>
          </div>
          <Link href="/app/customer/claims/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Claim
            </Button>
          </Link>
        </div>

        {/* Claims */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>All Claims ({filteredClaims.length})</CardTitle>
                <CardDescription>Complete history of your claims</CardDescription>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="in_review">Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading claims...</p>
              </div>
            ) : filteredClaims.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  {claims.length === 0 ? 'No claims submitted yet' : 'No claims match the selected filter'}
                </p>
                <Link href="/app/customer/claims/new">
                  <Button>Submit Your First Claim</Button>
                </Link>
              </div>
            ) : (
              <ClaimsTable claims={filteredClaims} basePath="/app/customer/claims" />
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}

export default function ClaimsPage() {
  return <ClaimsPageContent />}