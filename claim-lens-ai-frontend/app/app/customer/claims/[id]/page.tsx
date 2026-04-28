'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowLeft, MapPin, Clock, FileText, ImageIcon } from 'lucide-react'
import { useParams } from 'next/navigation'
import { AppLayout } from '@/components/app-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ClaimStatusBadge, EligibilityBadge, RiskBadge } from '@/components/claim-status-badge'
import { mockCurrentUser, mockClaims, mockRuleResults, mockAIReport } from '@/lib/mock-data'
import { Activity, FileText as FileTextIcon, Plus } from 'lucide-react'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/customer/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims', href: '/app/customer/claims', icon: <FileTextIcon className="w-5 h-5" />, spacing: true, activeColor: 'primary' as const },
  { label: 'New Claim', href: '/app/customer/claims/new', icon: <Plus className="w-5 h-5" />, spacing: true, activeColor: 'accent' as const },
]

interface ClaimDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default function ClaimDetailPage() {
  const params = useParams()
  const id = params.id as string
  const claim = mockClaims.find((c) => c.id === id)

  if (!claim) {
    return (
      <AppLayout user={mockCurrentUser} sidebarItems={SIDEBAR_ITEMS}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Claim Not Found</h2>
          <p className="text-muted-foreground mb-4">The claim you're looking for doesn't exist.</p>
          <Link href="/app/customer/claims">
            <Button>Back to Claims</Button>
          </Link>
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
            <h1 className="text-3xl font-bold text-foreground">Claim #{claim.id.split('-')[1].toUpperCase()}</h1>
            <p className="text-muted-foreground mt-1">{claim.claimType}</p>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Summary */}
          <div className="space-y-6">
            {/* Summary Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Claim Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <div className="mt-2">
                    <ClaimStatusBadge status={claim.status} />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Eligibility</p>
                  <div className="mt-2">
                    <EligibilityBadge status={claim.eligibility} />
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Risk Level</p>
                  <div className="mt-2">
                    <RiskBadge level={claim.riskLevel} />
                  </div>
                </div>
                <div className="border-t pt-4">
                  <p className="text-sm text-muted-foreground">Estimated Amount</p>
                  <p className="text-2xl font-bold mt-1">${claim.estimatedAmount?.toLocaleString()}</p>
                </div>
                {claim.approvedAmount && (
                  <div className="border-t pt-4">
                    <p className="text-sm text-muted-foreground">Approved Amount</p>
                    <p className="text-2xl font-bold mt-1 text-green-600">
                      ${claim.approvedAmount.toLocaleString()}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Claim Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Claim Type</p>
                  <p className="font-medium">{claim.claimType}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <p>Accident Date</p>
                  </div>
                  <p className="font-medium">{format(claim.accidentDate, 'MMMM dd, yyyy')} at {claim.accidentTime}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <p>Location</p>
                  </div>
                  <p className="font-medium">{claim.location.address}</p>
                  {claim.location.landmark && <p className="text-xs text-muted-foreground">{claim.location.landmark}</p>}
                </div>
                <div>
                  <p className="text-muted-foreground">Description</p>
                  <p className="font-medium">{claim.description}</p>
                </div>
              </CardContent>
            </Card>

            {/* Eligibility Rules */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Eligibility Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockRuleResults.map((rule) => (
                  <div key={rule.ruleId} className="flex items-start gap-3">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        rule.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {rule.passed ? '✓' : '✗'}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{rule.ruleName}</p>
                      <p className="text-xs text-muted-foreground">{rule.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Evidence & AI Report */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="photos" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="photos" className="gap-2">
                  <ImageIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Photos</span>
                </TabsTrigger>
                <TabsTrigger value="documents" className="gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Docs</span>
                </TabsTrigger>
                <TabsTrigger value="ai" className="gap-2">
                  <span className="text-sm">AI Report</span>
                </TabsTrigger>
              </TabsList>

              {/* Photos Tab */}
              <TabsContent value="photos">
                <Card>
                  <CardContent className="pt-6">
                    {claim.evidence.filter((e) => e.type === 'photo').length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {claim.evidence
                          .filter((e) => e.type === 'photo')
                          .map((file) => (
                            <div key={file.id} className="rounded-lg overflow-hidden border">
                              <img src={file.url || "/placeholder.svg"} alt={file.fileName} className="w-full h-48 object-cover" />
                              <p className="p-2 text-xs font-medium">{file.fileName}</p>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No photos uploaded</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Documents Tab */}
              <TabsContent value="documents">
                <Card>
                  <CardContent className="pt-6">
                    {claim.evidence.filter((e) => e.type === 'invoice').length > 0 ? (
                      <div className="space-y-2">
                        {claim.evidence
                          .filter((e) => e.type === 'invoice')
                          .map((file) => (
                            <div key={file.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted">
                              <FileText className="w-5 h-5 text-primary" />
                              <div className="flex-1">
                                <p className="font-medium text-sm">{file.fileName}</p>
                                <p className="text-xs text-muted-foreground">
                                  {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                View
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No documents uploaded</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* AI Report Tab */}
              <TabsContent value="ai">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">AI Analysis Report</CardTitle>
                    <CardDescription>Processed on {format(mockAIReport.processedAt, 'MMM dd, yyyy')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Summary</p>
                      <p className="text-sm">{mockAIReport.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-4 border-y">
                      <div>
                        <p className="text-sm text-muted-foreground">Risk Score</p>
                        <p className="text-2xl font-bold text-green-600">{mockAIReport.riskScore}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Confidence</p>
                        <p className="text-2xl font-bold text-blue-600">{Math.round(mockAIReport.confidence * 100)}%</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-2">Recommendation</p>
                      <div
                        className={`px-3 py-2 rounded-lg inline-block text-sm font-medium ${
                          mockAIReport.recommendedAction === 'approve'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {mockAIReport.recommendedAction === 'approve' ? 'Approve' : 'Manual Review'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Rejection Info */}
            {claim.status === 'rejected' && claim.rejectionReason && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardHeader>
                  <CardTitle className="text-lg text-destructive">Claim Rejected</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Reason</p>
                    <p className="text-sm">{claim.rejectionReason}</p>
                  </div>
                  {claim.decisionExplanation && (
                    <div>
                      <p className="text-sm font-medium mb-1">Explanation</p>
                      <p className="text-sm">{claim.decisionExplanation}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
