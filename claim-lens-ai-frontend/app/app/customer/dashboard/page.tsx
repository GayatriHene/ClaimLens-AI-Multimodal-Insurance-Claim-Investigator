'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Activity, FileText, CheckCircle, AlertCircle, RefreshCw, Clock, Brain, FileSearch } from 'lucide-react'
import { AuthGuard } from '@/components/auth-guard'
import { AppLayout } from '@/components/app-layout'
import { ProfileCard } from '@/components/profile-card'
import { KPICard } from '@/components/kpi-card'
import { ClaimsTable } from '@/components/claims-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuthStore } from '@/lib/useAuthStore'
import { getCustomerClaims } from '@/lib/api'
import { mockCurrentUser } from '@/lib/mock-data'
import { format } from 'date-fns'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/customer/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims', href: '/app/customer/claims', icon: <FileText className="w-5 h-5" />, spacing: true, activeColor: 'primary' as const },
  { label: 'New Claim', href: '/app/customer/claims/new', icon: <Plus className="w-5 h-5" />, spacing: true, activeColor: 'accent' as const },
]

function CustomerDashboardContent() {
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const user = useAuthStore((state) => state.user)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [claims, setClaims] = useState<any[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchClaims = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true)
    else setIsRefreshing(true)
    try {
      const claimsData = await getCustomerClaims()
      setClaims(Array.isArray(claimsData) ? claimsData : [])
      setError(null)
      setLastUpdated(new Date())
    } catch (err: any) {
      console.error('[DASHBOARD] Failed to fetch claims:', err)
      setError('Could not load claims. Is the backend running?')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  // Initial load + 30-second auto-polling
  useEffect(() => {
    fetchClaims()
    const timer = setInterval(() => fetchClaims(true), 30000)
    return () => clearInterval(timer)
  }, [fetchClaims])

  const activeClaims = claims.filter((c) => !['approved', 'rejected'].includes(c.status))
  const approvedClaims = claims.filter((c) => c.status === 'approved')
  const inReviewClaims = claims.filter((c) => ['in_review', 'review', 'processing', 'investigating'].includes(c.status))

  const filteredClaims = claims.filter((claim) => {
    if (statusFilter !== 'all' && claim.status !== statusFilter) return false
    return true
  })

  const displayUser = {
    ...mockCurrentUser,
    name: user?.fullName || mockCurrentUser.name,
  }

  return (
    <AppLayout user={displayUser} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-8">
        {/* Error Banner */}
        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="text-amber-700 text-sm">{error}</p>
          </div>
        )}

        {/* Profile */}
        {user && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-3">Profile Information</h2>
            <ProfileCard profile={user} isLoading={isLoading} />
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back, {user?.fullName?.split(' ')[0] || mockCurrentUser.name.split(' ')[0]}!
              {' '}
              <span className="text-xs text-muted-foreground/70">
                Updated {format(lastUpdated, 'HH:mm:ss')} · auto-refreshes every 30s
              </span>
            </p>
          </div>
          <div className="flex gap-2">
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
            <Link href="/app/customer/claims/new">
              <Button className="gap-2">
                <Plus className="w-4 h-4" /> New Claim
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Claims"
            value={isLoading ? '...' : claims.length}
            icon={<FileText className="w-5 h-5" />}
          />
          <KPICard
            title="Active Claims"
            value={isLoading ? '...' : activeClaims.length}
            icon={<Clock className="w-5 h-5" />}
          />
          <KPICard
            title="Under Review"
            value={isLoading ? '...' : inReviewClaims.length}
            icon={<AlertCircle className="w-5 h-5" />}
          />
          <KPICard
            title="Approved"
            value={isLoading ? '...' : approvedClaims.length}
            icon={<CheckCircle className="w-5 h-5" />}
          />
        </div>

        {/* Claim Process Status — show if any active claim */}
        {!isLoading && activeClaims.length > 0 && (
          <Card className="border-blue-200 bg-blue-50/30">
            <CardHeader>
              <CardTitle className="text-base">Your Claim is Being Processed</CardTitle>
              <CardDescription>Showing status of your most recent active claim</CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const latest = activeClaims[0]
                const steps = [
                  { label: 'Submitted', icon: CheckCircle, done: true },
                  { label: 'AI Analysis', icon: Brain, done: ['processing', 'in_review', 'review', 'approved', 'rejected', 'investigating'].includes(latest.status) },
                  { label: 'Under Review', icon: FileSearch, done: ['in_review', 'review', 'approved', 'rejected', 'investigating'].includes(latest.status) },
                  { label: 'Decision', icon: CheckCircle, done: ['approved', 'rejected'].includes(latest.status) },
                ]
                return (
                  <div className="space-y-2">
                    <p className="text-sm font-medium mb-3">{latest.claim_number} — {latest.claim_type}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {steps.map((s, i) => {
                        const Icon = s.icon
                        const isCurrent = !s.done && (i === 0 || steps[i - 1].done)
                        return (
                          <div key={i} className="flex items-center gap-1">
                            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border ${
                              s.done ? 'bg-green-100 text-green-700 border-green-200' :
                              isCurrent ? 'bg-amber-100 text-amber-700 border-amber-200 animate-pulse' :
                              'bg-slate-100 text-slate-400 border-slate-200'
                            }`}>
                              <Icon className="w-3 h-3" />
                              {s.label}
                            </div>
                            {i < steps.length - 1 && <span className="text-muted-foreground/40">→</span>}
                          </div>
                        )
                      })}
                    </div>
                    <Link href={`/app/customer/claims/${latest.id}`}>
                      <Button variant="link" className="p-0 h-auto text-xs text-blue-600 mt-1">
                        View detailed status →
                      </Button>
                    </Link>
                  </div>
                )
              })()}
            </CardContent>
          </Card>
        )}

        {/* Claims Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>All Claims ({claims.length})</CardTitle>
                <CardDescription>Manage and track all your insurance claims</CardDescription>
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
                  <SelectItem value="in_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-muted rounded animate-pulse" />)}
              </div>
            ) : filteredClaims.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground mb-4">
                  {claims.length === 0 ? 'No claims yet. Submit your first claim to get started.' : 'No claims match the selected filter.'}
                </p>
                <Link href="/app/customer/claims/new">
                  <Button variant="outline" className="gap-2">
                    <Plus className="w-4 h-4" /> Submit a Claim
                  </Button>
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

export default function CustomerDashboard() {
  return (
    <AuthGuard requiredRole="customer">
      <CustomerDashboardContent />
    </AuthGuard>
  )
}