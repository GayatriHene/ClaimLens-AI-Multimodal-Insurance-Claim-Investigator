'use client'

import { useState, useEffect, useCallback } from 'react'
import { Activity, FileText, RefreshCw } from 'lucide-react'
import { AppLayout } from '@/components/app-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuthStore } from '@/lib/useAuthStore'
import { getInvestigatorClaimsMe } from '@/lib/api'
import { mockInvestigator } from '@/lib/mock-data'
import { ClaimsTable } from '@/components/claims-table'
import { format } from 'date-fns'
import { AuthGuard } from '@/components/auth-guard'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/investigator/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims Queue', href: '/app/investigator/claims', icon: <FileText className="w-5 h-5" />, spacing: true },
]

function InvestigatorClaimsContent() {
  const user = useAuthStore((s) => s.user)
  const [claims, setClaims] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const [error, setError] = useState<string | null>(null)

  const fetchClaims = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true)
    else setIsRefreshing(true)
    try {
      const data = await getInvestigatorClaimsMe()
      setClaims(Array.isArray(data) ? data : [])
      setError(null)
      setLastUpdated(new Date())
    } catch (err) {
      setError('Could not load claims. Is the backend running?')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchClaims()
    const timer = setInterval(() => fetchClaims(true), 30000)
    return () => clearInterval(timer)
  }, [fetchClaims])

  const filtered = statusFilter === 'all' ? claims : claims.filter((c) => c.status === statusFilter)
  const displayUser = { ...mockInvestigator, name: user?.fullName || mockInvestigator.name }

  return (
    <AppLayout user={displayUser} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-700">⚠️ {error}</div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Claims Investigation Queue</h1>
            <p className="text-muted-foreground mt-1">
              Claims assigned to you for investigation
              <span className="text-xs ml-2 text-muted-foreground/60">
                Updated {format(lastUpdated, 'HH:mm:ss')} · auto-refreshes every 30s
              </span>
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchClaims(true)}
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Filter + Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Claims ({filtered.length})</CardTitle>
                <CardDescription>
                  {claims.length === 0
                    ? 'No claims assigned yet — they appear when a customer selects you'
                    : 'Click a claim to view full details and take action'}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="submitted">Submitted</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="in_review">Under Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ClaimsTable
              claims={filtered}
              isLoading={isLoading}
              basePath="/app/investigator/claims"
            />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}

export default function InvestigatorClaimsPage() {
  return (
    <AuthGuard requiredRole="investigator">
      <InvestigatorClaimsContent />
    </AuthGuard>
  )
}
