'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Activity, FileText, AlertTriangle, Clock } from 'lucide-react'
import { AuthGuard } from '@/components/auth-guard'
import { AppLayout } from '@/components/app-layout'
import { ProfileCard } from '@/components/profile-card'
import { KPICard } from '@/components/kpi-card'
import { WorkloadScheduleCard } from '@/components/workload-schedule-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useAuthStore } from '@/lib/useAuthStore'
import { mockInvestigator, mockInvestigatorQueue } from '@/lib/mock-data'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/investigator/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims Queue', href: '/app/investigator/claims', icon: <FileText className="w-5 h-5" />, badge: 3, spacing: true },
]

function InvestigatorDashboardContent() {
  const user = useAuthStore((state) => state.user)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(false)
  }, [])

  const pendingClaims = mockInvestigatorQueue.filter((c) => c.status === 'review')
  const highRiskClaims = mockInvestigatorQueue.filter((c) => c.riskLevel === 'high' || c.riskLevel === 'critical')
  const avgReviewTime = '2.4h'

  const displayUser = {
    ...mockInvestigator,
    name: user?.fullName || mockInvestigator.name,
  }

  return (
    <AppLayout user={displayUser} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-8">
        {/* User Profile Card */}
        {user && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-3">Profile Information</h2>
            <ProfileCard profile={user} isLoading={isLoading} />
          </div>
        )}

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Investigation Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome, {user?.fullName?.split(' ')[0] || mockInvestigator.name.split(' ')[0]}! Manage your claim investigations.</p>
        </div>

        {/* Workload & Schedule Card */}
        <WorkloadScheduleCard />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Pending Claims"
            value={pendingClaims.length}
            icon={<FileText className="w-5 h-5" />}
            trend={{ value: 12, direction: 'up' }}
          />
          <KPICard
            title="High Risk Claims"
            value={highRiskClaims.length}
            icon={<AlertTriangle className="w-5 h-5" />}
          />
          <KPICard
            title="Failed AI Jobs"
            value="0"
            icon={<Activity className="w-5 h-5" />}
          />
          <KPICard
            title="Avg Review Time"
            value={avgReviewTime}
            icon={<Clock className="w-5 h-5" />}
            trend={{ value: 8, direction: 'down' }}
          />
        </div>

        {/* Work Queue */}
        <Card>
          <CardHeader>
            <CardTitle>Work Queue</CardTitle>
            <CardDescription>Claims pending investigation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockInvestigatorQueue.slice(0, 5).map((claim) => (
                <Link key={claim.id} href={`/app/investigator/claims/${claim.id}`}>
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted transition-colors cursor-pointer">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium text-sm">
                            Claim #{claim.id.split('-')[1].toUpperCase()}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{claim.claimType}</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Status: {claim.status}</span>
                        <span>•</span>
                        <span>Risk: {claim.riskLevel}</span>
                        <span>•</span>
                        <span>AI: {claim.aiJobStatus}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-sm">${claim.estimatedAmount?.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">{format(claim.accidentDate, 'MMM dd')}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            {mockInvestigatorQueue.length > 5 && (
              <Link href="/app/investigator/claims">
                <Button variant="outline" className="w-full mt-4 bg-transparent">
                  View All Claims →
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Approval Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">87%</div>
              <p className="text-xs text-muted-foreground mt-2">This month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Fraud Detection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">3</div>
              <p className="text-xs text-muted-foreground mt-2">Suspicious claims flagged</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Avg Claim Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">$8.5K</div>
              <p className="text-xs text-muted-foreground mt-2">Under review</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}

export default function InvestigatorDashboard() {
  return (
    <AuthGuard requiredRole="investigator">
      <InvestigatorDashboardContent />
    </AuthGuard>
  )
}
