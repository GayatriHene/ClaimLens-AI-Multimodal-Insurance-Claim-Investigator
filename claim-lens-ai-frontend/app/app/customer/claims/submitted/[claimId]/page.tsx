'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, AlertCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { AppLayout } from '@/components/app-layout'
import { ClaimProcessingStepper } from '@/components/claim-processing-stepper'
import { CustomerClaimHistoryCard } from '@/components/customer-claim-history-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { mockCurrentUser, mockClaims, mockInvestigators } from '@/lib/mock-data'
import { Activity, FileText, Plus } from 'lucide-react'
import { SelectedInvestigatorCard } from '@/components/selected-investigator-card'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/customer/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims', href: '/app/customer/claims', icon: <FileText className="w-5 h-5" />, badge: 3, spacing: true, activeColor: 'primary' as const },
  { label: 'New Claim', href: '/app/customer/claims/new', icon: <Plus className="w-5 h-5" />, spacing: true, activeColor: 'accent' as const },
]

interface ProcessingStep {
  id: string
  label: string
  description: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  startTime?: Date
  completedTime?: Date
}

export default function SubmittedClaimPage() {
  const params = useParams()
  const claimId = params.claimId as string
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([
    {
      id: 'submitted',
      label: 'Claim Submitted',
      description: 'Your claim has been successfully submitted',
      status: 'completed',
      completedTime: new Date(),
    },
    {
      id: 'eligibility',
      label: 'Eligibility Checks',
      description: 'Verifying policy coverage and claim eligibility',
      status: 'processing',
      startTime: new Date(),
    },
    {
      id: 'evidence',
      label: 'Evidence Processing',
      description: 'Analyzing photos, videos, and documents',
      status: 'pending',
    },
    {
      id: 'ai-report',
      label: 'AI Report Generation',
      description: 'Running fraud detection and analysis',
      status: 'pending',
    },
    {
      id: 'investigator',
      label: 'Investigator Review',
      description: 'Our investigator will review your claim',
      status: 'pending',
    },
  ])

  // Simulate processing progress
  useEffect(() => {
    const interval = setInterval(() => {
      setProcessingSteps((prev) =>
        prev.map((step, idx) => {
          if (step.status === 'processing' && Math.random() > 0.7) {
            return {
              ...step,
              status: 'completed',
              completedTime: new Date(),
            }
          }
          if (step.status === 'pending' && idx > 0 && prev[idx - 1].status === 'completed' && Math.random() > 0.8) {
            return {
              ...step,
              status: 'processing',
              startTime: new Date(),
            }
          }
          return step
        })
      )
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const customerClaims = mockClaims.filter((c) => c.customerId === mockCurrentUser.id)

  return (
    <AppLayout user={mockCurrentUser} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/app/customer/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Claim Processing</h1>
            <p className="text-muted-foreground mt-1">Your claim is being processed. Check status below.</p>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Main Column - Processing */}
          <div className="lg:col-span-2 space-y-6">
            {/* Claim Submitted Confirmation */}
            <Card>
              <CardHeader>
                <CardTitle>Claim Submitted Successfully</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Claim ID</p>
                    <p className="text-lg font-semibold font-mono">{claimId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Submitted At</p>
                    <p className="text-lg font-semibold">{new Date().toLocaleTimeString()}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estimated Processing Time</p>
                  <p className="text-lg font-semibold flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    2-5 minutes
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Processing Timeline */}
            <ClaimProcessingStepper claimId={claimId} steps={processingSteps} />

            {/* AI Job Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI Processing Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">Job Status</p>
                      <p className="text-sm text-muted-foreground">Evidence Analysis Engine</p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
                      Running
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary rounded-full h-2 w-2/3 animate-pulse" />
                  </div>
                </div>

                <details className="text-sm">
                  <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Advanced (Job details)
                  </summary>
                  <div className="mt-3 space-y-2 pl-4 border-l-2 border-muted">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Job ID</span>
                      <span className="font-mono">job-ai-2024-001234</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Model</span>
                      <span className="font-mono">ClaimLens-Vision-v2.1</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Started At</span>
                      <span className="font-mono">{new Date(Date.now() - 30000).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </details>
              </CardContent>
            </Card>

            {/* Info Message */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Our system will automatically run eligibility checks and AI analysis. An investigator will review your claim and contact you if additional information is needed.
              </AlertDescription>
            </Alert>
          </div>

          {/* Sidebar - Investigator + Claim History */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              {/* Selected Investigator Card */}
              {mockInvestigators[0] && (
                <SelectedInvestigatorCard
                  investigator={mockInvestigators[0]}
                  assignmentReason="policy_opened"
                />
              )}
              
              {/* Claim History Card */}
              <CustomerClaimHistoryCard claims={customerClaims} />
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
