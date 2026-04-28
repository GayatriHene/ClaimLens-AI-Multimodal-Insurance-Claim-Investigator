'use client'

import { useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import {
  ArrowLeft,
  MapPin,
  Clock,
  FileText,
  ImageIcon,
  MessageSquare,
  CheckCircle,
  X as XIcon,
  Flag,
  Eye,
} from 'lucide-react'
import { useParams } from 'next/navigation'
import { AppLayout } from '@/components/app-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ClaimStatusBadge, EligibilityBadge, RiskBadge, AIJobStatusBadge } from '@/components/claim-status-badge'
import { mockInvestigator, mockClaims, mockRuleResults, mockAIReport } from '@/lib/mock-data'
import { Activity, TicketCheck as DocumentCheck } from 'lucide-react'

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/app/investigator/dashboard', icon: <Activity className="w-5 h-5" /> },
  { label: 'Claims Queue', href: '/app/investigator/claims', icon: <FileText className="w-5 h-5" /> },
]

export default function InvestigatorClaimDetailPage() {
  const params = useParams()
  const id = params.id as string
  const claim = mockClaims.find((c) => c.id === id)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [comparisonOpen, setComparisonOpen] = useState(false)
  const [internalNote, setInternalNote] = useState('')

  if (!claim) {
    return (
      <AppLayout user={mockInvestigator} sidebarItems={SIDEBAR_ITEMS}>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Claim Not Found</h2>
          <p className="text-muted-foreground mb-4">The claim you're looking for doesn't exist.</p>
          <Link href="/app/investigator/claims">
            <Button>Back to Claims</Button>
          </Link>
        </div>
      </AppLayout>
    )
  }

  const handleApprove = () => {
    alert('Claim approved!')
  }

  const handleReject = () => {
    alert(`Claim rejected with reason: ${rejectionReason}`)
    setRejectDialogOpen(false)
  }

  return (
    <AppLayout user={mockInvestigator} sidebarItems={SIDEBAR_ITEMS}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/app/investigator/claims">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Claim #{claim.id.split('-')[1].toUpperCase()}</h1>
            <p className="text-muted-foreground mt-1">{claim.claimType}</p>
          </div>
        </div>

        {/* 3-Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Panel A: Left - Claim Info & Actions */}
          <div className="space-y-6">
            {/* Customer Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Customer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Name</p>
                  <p className="font-medium">John Doe</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">john@example.com</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">(555) 123-4567</p>
                </div>
              </CardContent>
            </Card>

            {/* Policy Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Policy Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Policy #</p>
                  <p className="font-medium">POL-2024-001523</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Type</p>
                  <p className="font-medium">Auto Insurance</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Coverage</p>
                  <p className="font-medium">$50,000</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Deductible</p>
                  <p className="font-medium">$500</p>
                </div>
              </CardContent>
            </Card>

            {/* Status & Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-muted-foreground text-xs mb-2">Claim Status</p>
                  <ClaimStatusBadge status={claim.status} />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-2">Eligibility</p>
                  <EligibilityBadge status={claim.eligibility} />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-2">Risk Level</p>
                  <RiskBadge level={claim.riskLevel} />
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-2">AI Job Status</p>
                  <AIJobStatusBadge status={claim.aiJobStatus} />
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full gap-2 bg-green-600 hover:bg-green-700" onClick={handleApprove}>
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  className="w-full gap-2"
                  onClick={() => setRejectDialogOpen(true)}
                >
                  <XIcon className="w-4 h-4" />
                  Reject
                </Button>
                <Button variant="outline" className="w-full gap-2 bg-transparent">
                  <Flag className="w-4 h-4" />
                  Flag as Suspicious
                </Button>
                <Button variant="outline" className="w-full gap-2 bg-transparent">
                  <MessageSquare className="w-4 h-4" />
                  Request More Info
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Panel B: Center - Evidence Viewer */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="photos" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="photos" className="gap-2">
                  <ImageIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Photos</span>
                </TabsTrigger>
                <TabsTrigger value="documents" className="gap-2">
                  <ImageIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Docs</span>
                </TabsTrigger>
                <TabsTrigger value="details" className="gap-2">
                  <span className="text-sm">Details</span>
                </TabsTrigger>
              </TabsList>

              {/* Photos */}
              <TabsContent value="photos">
                <Card>
                  <CardContent className="pt-6">
                    {claim.evidence.filter((e: any) => e.type === 'photo').length > 0 ? (
                      <div className="grid grid-cols-1 gap-4">
                        {claim.evidence
                          .filter((e: any) => e.type === 'photo')
                          .map((file: any) => (
                            <div key={file.id} className="rounded-lg overflow-hidden border cursor-pointer hover:shadow-lg transition-shadow">
                              <img src={file.url || "/placeholder.svg"} alt={file.fileName} className="w-full h-80 object-cover" />
                              <div className="p-3 bg-card border-t">
                                <p className="text-sm font-medium">{file.fileName}</p>
                                <p className="text-xs text-muted-foreground">{format(file.uploadedAt, 'MMM dd, yyyy')}</p>
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No photos uploaded</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Documents */}
              <TabsContent value="documents">
                <Card>
                  <CardContent className="pt-6">
                    {claim.evidence.filter((e: any) => e.type === 'invoice').length > 0 ? (
                      <div className="space-y-2">
                        {claim.evidence
                          .filter((e: any) => e.type === 'invoice')
                          .map((file: any) => (
                            <div key={file.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted cursor-pointer">
                              <ImageIcon className="w-5 h-5 text-primary flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{file.fileName}</p>
                                <p className="text-xs text-muted-foreground">
                                  {(file.fileSize / 1024 / 1024).toFixed(2)} MB • {format(file.uploadedAt, 'MMM dd, yyyy')}
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No documents</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Claim Details */}
              <TabsContent value="details">
                <Card>
                  <CardContent className="pt-6 space-y-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Claim Type</p>
                      <p className="font-medium">{claim.claimType}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Accident Date & Time</p>
                      <p className="font-medium">
                        {format(claim.accidentDate, 'MMMM dd, yyyy')} at {claim.accidentTime}
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <MapPin className="w-4 h-4" />
                        Location
                      </div>
                      <p className="font-medium">{claim.location.address}</p>
                      {claim.location.landmark && (
                        <p className="text-xs text-muted-foreground mt-1">{claim.location.landmark}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Description</p>
                      <p className="font-medium">{claim.description}</p>
                    </div>
                    <div className="pt-3 border-t grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-muted-foreground text-xs">Estimated Amount</p>
                        <p className="font-bold">${claim.estimatedAmount?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Submitted</p>
                        <p className="font-bold">{format(claim.createdAt, 'MMM dd')}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Panel C: Right - AI & Rules */}
          <div className="space-y-6">
            <Tabs defaultValue="eligibility" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="eligibility" className="text-xs">
                  Rules
                </TabsTrigger>
                <TabsTrigger value="ai" className="text-xs">
                  AI Report
                </TabsTrigger>
                <TabsTrigger value="comparison" className="text-xs">
                  Compare
                </TabsTrigger>
              </TabsList>

              {/* Eligibility Rules */}
              <TabsContent value="eligibility">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Eligibility Rules</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {mockRuleResults.map((rule) => (
                      <div key={rule.ruleId} className="flex items-start gap-2">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold ${
                            rule.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {rule.passed ? '✓' : '✗'}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-xs">{rule.ruleName}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{rule.description}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* AI Summary */}
              <TabsContent value="ai">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">AI Analysis</CardTitle>
                    <CardDescription className="text-xs">
                      Processed {format(mockAIReport.processedAt, 'MMM dd')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs mb-2">Summary</p>
                      <p className="text-xs">{mockAIReport.summary}</p>
                    </div>
                    <div className="bg-muted p-3 rounded-lg">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-muted-foreground text-xs">Risk Score</p>
                          <p className="font-bold">{mockAIReport.riskScore}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Confidence</p>
                          <p className="font-bold">{Math.round(mockAIReport.confidence * 100)}%</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-2">Recommendation</p>
                      <div
                        className={`px-2 py-1 rounded text-xs font-medium inline-block ${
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

              {/* Similarity Comparison */}
              <TabsContent value="comparison">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Similarity Match</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="bg-muted p-3 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">92%</p>
                      <p className="text-xs text-muted-foreground mt-1">Similarity Score</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-2">Match Type</p>
                      <Select defaultValue="user_history">
                        <SelectTrigger className="text-xs h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user_history">User History Match</SelectItem>
                          <SelectItem value="global">Global Match</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs bg-transparent"
                      onClick={() => setComparisonOpen(true)}
                    >
                      View Comparison
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Internal Notes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Internal Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  placeholder="Add investigation notes..."
                  className="text-sm min-h-24"
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                />
                <Button size="sm" className="w-full" onClick={() => setInternalNote('')}>
                  Save Note
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Claim</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Rejection Reason</label>
              <Select value={rejectionReason} onValueChange={setRejectionReason}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="insufficient_evidence">Insufficient Evidence</SelectItem>
                  <SelectItem value="policy_exclusion">Policy Exclusion</SelectItem>
                  <SelectItem value="fraud_suspected">Fraud Suspected</SelectItem>
                  <SelectItem value="out_of_coverage">Out of Coverage Period</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Textarea placeholder="Explanation..." className="min-h-20" />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleReject}>
                Reject Claim
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Comparison Modal */}
      <Dialog open={comparisonOpen} onOpenChange={setComparisonOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Similarity Comparison</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-medium text-sm mb-3">Current Claim</p>
              <img
                src={claim.evidence[0]?.url || "/placeholder.svg"}
                alt="current"
                className="w-full h-48 object-cover rounded-lg"
              />
            </div>
            <div>
              <p className="font-medium text-sm mb-3">Matched Claim</p>
              <img
                src={claim.evidence[0]?.url || "/placeholder.svg"}
                alt="matched"
                className="w-full h-48 object-cover rounded-lg opacity-75"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
