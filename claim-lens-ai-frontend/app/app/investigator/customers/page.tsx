'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { AppLayout } from '@/components/app-layout'
import { CustomerDirectoryTable } from '@/components/customer-directory-table'
import { Button } from '@/components/ui/button'
import { mockInvestigator, mockInvestigatorQueue } from '@/lib/mock-data'
import { Activity, FileText, AlertTriangle, BarChart3, Users } from 'lucide-react'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/investigator/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims Queue', href: '/app/investigator/claims', icon: <FileText className="w-5 h-5" />, badge: 3, spacing: true },
  { label: 'History', href: '/app/investigator/history', icon: <BarChart3 className="w-5 h-5" />, spacing: true },
  { label: 'Customers', href: '/app/investigator/customers', icon: <Users className="w-5 h-5" /> },
]

export default function CustomersPage() {
  // Extract unique customers from claims
  const customersMap = new Map()
  mockInvestigatorQueue.forEach((claim) => {
    if (!customersMap.has(claim.customerId)) {
      customersMap.set(claim.customerId, {
        customerId: claim.customerId,
        name: `Customer ${claim.customerId.split('-')[1]}`,
        totalClaims: 0,
        approved: 0,
        rejected: 0,
        fraudFlagged: 0,
        lastClaimDate: claim.accidentDate,
      })
    }

    const customer = customersMap.get(claim.customerId)
    customer.totalClaims += 1
    if (claim.status === 'approved') customer.approved += 1
    if (claim.status === 'rejected') customer.rejected += 1
    if (claim.riskLevel === 'high') customer.fraudFlagged += 1
    if (claim.accidentDate > customer.lastClaimDate) {
      customer.lastClaimDate = claim.accidentDate
    }
  })

  const customers = Array.from(customersMap.values())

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
            <h1 className="text-3xl font-bold text-foreground">Customers</h1>
            <p className="text-muted-foreground mt-1">View customer claim history and statistics</p>
          </div>
        </div>

        {/* Directory Table */}
        <div className="animate-fade-in">
          <CustomerDirectoryTable customers={customers} />
        </div>
      </div>
    </AppLayout>
  )
}
