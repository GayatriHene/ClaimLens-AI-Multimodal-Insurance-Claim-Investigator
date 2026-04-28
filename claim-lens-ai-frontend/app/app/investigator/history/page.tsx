'use client'

import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { AppLayout } from '@/components/app-layout'
import { InvestigatorHistoryTable } from '@/components/investigator-history-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { mockInvestigator, mockInvestigatorQueue } from '@/lib/mock-data'
import { Activity, FileText, AlertTriangle, Clock, BarChart3 } from 'lucide-react'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/investigator/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims Queue', href: '/app/investigator/claims', icon: <FileText className="w-5 h-5" />, badge: 3, spacing: true },
  { label: 'History', href: '/app/investigator/history', icon: <BarChart3 className="w-5 h-5" />, spacing: true },
  { label: 'Customers', href: '/app/investigator/customers', icon: <AlertTriangle className="w-5 h-5" /> },
]

export default function InvestigatorHistoryPage() {
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null)

  const handleViewReport = (claimId: string) => {
    setSelectedClaimId(claimId)
    // In a real app, this would open a modal or navigate to a report page
    console.log('View report for claim:', claimId)
  }

  return (
    <AppLayout user={mockInvestigator} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/app/investigator/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Review History</h1>
            <p className="text-muted-foreground mt-1">Your claim review performance and history</p>
          </div>
        </div>

        {/* History Table */}
        <div className="animate-fade-in">
          <InvestigatorHistoryTable claims={mockInvestigatorQueue} onViewReport={handleViewReport} />
        </div>
      </div>
    </AppLayout>
  )
}
