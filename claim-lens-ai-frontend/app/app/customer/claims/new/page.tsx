'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CheckCircle, Clock, Loader, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { AppLayout } from '@/components/app-layout'
import { ClaimWizard } from '@/components/claim-wizard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { mockCurrentUser } from '@/lib/mock-data'
import { FileText, Plus, Activity } from 'lucide-react'
import { createClaim, assignInvestigator, submitClaim } from '@/lib/api'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/customer/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims', href: '/app/customer/claims', icon: <FileText className="w-5 h-5" />, spacing: true, activeColor: 'primary' as const },
  { label: 'New Claim', href: '/app/customer/claims/new', icon: <Plus className="w-5 h-5" />, spacing: true, activeColor: 'accent' as const },
]

export default function NewClaimPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedClaimId, setSubmittedClaimId] = useState<string | null>(null)

  const [processStage, setProcessStage] = useState<number>(0)

  const handleClaimComplete = async (data: any) => {
    setIsSubmitting(true)
    setProcessStage(0)

    try {
      const incidentDateTime = `${data.incidentDate}T${data.incidentTime || '00:00'}:00`
      const claimPayload = {
        policy_id: data.policyId || data.policyNumber || '',
        claim_type: data.claimType || 'other',
        incident_datetime: incidentDateTime,
        incident_location_lat: data.location?.latitude,
        incident_location_lng: data.location?.longitude,
        incident_location_address: data.location?.address,
        incident_location_method: 'manual_pin',
        incident_description: data.incidentDescription,
      }

      // Create claim in backend DB
      const createdClaim = await createClaim(claimPayload)
      console.log('[NEW CLAIM] Created:', createdClaim)

      setProcessStage(1)

      // assign investigator if selected
      if (data.selectedInvestigatorId) {
        try {
          await assignInvestigator(createdClaim.id, data.selectedInvestigatorId)
          console.log('[NEW CLAIM] Investigator assigned:', data.selectedInvestigatorId)
        } catch (assignmentError) {
          console.warn('[NEW CLAIM] Investigator assignment failed:', assignmentError)
        }
      }

      setProcessStage(2)

      // Submit claim to move out of draft
      await submitClaim(createdClaim.id)
      console.log('[NEW CLAIM] Submitted claim:', createdClaim.id)

      setProcessStage(3)

      // simulate progression status for UI
      await new Promise((resolve) => setTimeout(resolve, 500))
      setProcessStage(4)

      // Redirect to claim detail page
      setSubmittedClaimId(createdClaim.id)
      router.push(`/app/customer/claims/${createdClaim.id}`)
    } catch (error) {
      console.error('[NEW CLAIM] Error during claim submission process:', error)
      setIsSubmitting(false)
    }
  }

  if (isSubmitting && submittedClaimId) {
    return (
      <AppLayout user={mockCurrentUser} sidebarItems={SIDEBAR_ITEMS}>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">Processing Your Claim</h1>
            <p className="text-muted-foreground mt-1">Please wait while we process your submission</p>
          </div>

          {/* Processing Status */}
          <div className="max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>Claim Processing Status</CardTitle>
                <CardDescription>Claim ID: {submittedClaimId}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Timeline */}
                <div className="space-y-4">
                  {[
                    { step: 'Submitted', key: 'submitted', icon: CheckCircle },
                    { step: 'Under Review', key: 'in_review', icon: Clock },
                    { step: 'AI Analysis', key: 'ai_analysis', icon: Clock },
                    { step: 'Investigator Approval', key: 'investigator_review', icon: Clock },
                  ].map((item, idx) => {
                    const Icon = item.icon
                    const stageStatus =
                      idx < processStage
                        ? 'completed'
                        : idx === processStage
                        ? 'processing'
                        : 'pending'

                    return (
                      <div key={idx} className="flex gap-4 items-start">
                        <div className="mt-1">
                          <Icon
                            className={`w-5 h-5 ${
                              stageStatus === 'completed'
                                ? 'text-green-600'
                                : stageStatus === 'processing'
                                ? 'text-primary animate-spin'
                                : 'text-muted-foreground'
                            }`}
                          />
                        </div>
                        <div>
                          <p className={`font-medium ${stageStatus === 'pending' ? 'text-muted-foreground' : ''}`}>
                            {item.step}
                          </p>
                          {stageStatus === 'completed' && (
                            <p className="text-sm text-muted-foreground">Completed successfully</p>
                          )}
                          {stageStatus === 'processing' && (
                            <p className="text-sm text-muted-foreground">In progress...</p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Info Message */}
                <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-blue-900 dark:text-blue-300">What happens next?</p>
                        <p className="text-blue-800 dark:text-blue-400 mt-1">
                          Our system will automatically run eligibility checks and AI analysis. This usually takes 2-5 minutes. 
                          An investigator will review your claim and contact you if additional information is needed.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Action */}
                <Button
                  onClick={() => router.push(`/app/customer/claims/${submittedClaimId}`)}
                  className="w-full"
                >
                  View Claim Details
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout user={mockCurrentUser} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/app/customer/claims">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Create a New Claim</h1>
            <p className="text-muted-foreground mt-1">Submit accident details and upload evidence to start claim review.</p>
          </div>
        </div>

        {/* Wizard */}
        <div className="max-w-3xl">
          <ClaimWizard onComplete={handleClaimComplete} />
        </div>
      </div>
    </AppLayout>
  )
}
