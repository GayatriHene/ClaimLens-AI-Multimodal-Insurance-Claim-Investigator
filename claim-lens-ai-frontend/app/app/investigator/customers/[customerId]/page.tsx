'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { AppLayout } from '@/components/app-layout'
import { CustomerProfileSummaryCard } from '@/components/customer-profile-summary-card'
import { CustomerClaimTabs } from '@/components/customer-claim-tabs'
import { CaseFileDrawer } from '@/components/case-file-drawer'
import { Button } from '@/components/ui/button'
import { mockInvestigator, mockInvestigatorQueue } from '@/lib/mock-data'
import { Activity, FileText, AlertTriangle, BarChart3, Users } from 'lucide-react'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/investigator/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims Queue', href: '/app/investigator/claims', icon: <FileText className="w-5 h-5" />, badge: 3, spacing: true },
  { label: 'History', href: '/app/investigator/history', icon: <BarChart3 className="w-5 h-5" />, spacing: true },
  { label: 'Customers', href: '/app/investigator/customers', icon: <Users className="w-5 h-5" /> },
]

export default function CustomerDetailPage() {
  const params = useParams()
  const customerId = params.customerId as string
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null)

  // Filter claims for this customer
  const customerClaims = mockInvestigatorQueue.filter((claim) => claim.customerId === customerId)

  const selectedClaim = customerClaims.find((c) => c.id === selectedClaimId)

  if (customerClaims.length === 0) {
    return (
      <AppLayout user={mockInvestigator} sidebarItems={SIDEBAR_ITEMS}>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/app/investigator/customers">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Customer Not Found</h1>
              <p className="text-muted-foreground mt-1">No claims found for this customer</p>
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout user={mockInvestigator} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/app/investigator/customers">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Customer Case File</h1>
            <p className="text-muted-foreground mt-1">View customer history and claim details</p>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Sidebar - Customer Profile */}
          <div className="lg:col-span-1 animate-slide-up">
            <div className="sticky top-6">
              <CustomerProfileSummaryCard customerId={customerId} claims={customerClaims} />
            </div>
          </div>

          {/* Main - Claims History */}
          <div className="lg:col-span-2 animate-slide-up">
            <CustomerClaimTabs claims={customerClaims} onViewClaim={setSelectedClaimId} />
          </div>
        </div>

        {/* Case File Drawer */}
        {selectedClaim && (
          <CaseFileDrawer
            claim={selectedClaim}
            open={!!selectedClaim}
            onOpenChange={(open) => {
              if (!open) setSelectedClaimId(null)
            }}
          />
        )}
      </div>
    </AppLayout>
  )
}
