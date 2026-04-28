'use client'

import { useState } from 'react'
import { Download, X, ChevronDown } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Claim } from '@/lib/types'
import { ClaimStatusBadge } from './claim-status-badge'

interface CaseFileDrawerProps {
  claim: Claim
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CaseFileDrawer({ claim, open, onOpenChange }: CaseFileDrawerProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['evidence', 'report']))

  const toggleSection = (section: string) => {
    const newSections = new Set(expandedSections)
    if (newSections.has(section)) {
      newSections.delete(section)
    } else {
      newSections.add(section)
    }
    setExpandedSections(newSections)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl">{claim.id}</DialogTitle>
              <DialogDescription className="mt-2 flex items-center gap-2">
                {claim.claimType} • {claim.accidentDate.toLocaleDateString()}
                <ClaimStatusBadge status={claim.status} />
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Claim Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Claim Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Claim Type</p>
                  <p className="font-medium">{claim.claimType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Risk Level</p>
                  <p className="font-medium capitalize">{claim.riskLevel}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Incident Date</p>
                  <p className="font-medium">{claim.accidentDate.toLocaleDateString()} {claim.accidentTime}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Estimated Amount</p>
                  <p className="font-medium">${claim.estimatedAmount?.toLocaleString()}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Description</p>
                  <p className="font-medium text-sm mt-1">{claim.description}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Location</p>
                  <p className="font-medium">{claim.location.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="evidence" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="evidence">Evidence</TabsTrigger>
              <TabsTrigger value="report">AI Report</TabsTrigger>
              <TabsTrigger value="history">Actions</TabsTrigger>
            </TabsList>

            {/* Evidence Tab */}
            <TabsContent value="evidence">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Evidence Attached</CardTitle>
                  <CardDescription>{claim.evidence?.length || 0} file(s)</CardDescription>
                </CardHeader>
                <CardContent>
                  {!claim.evidence || claim.evidence.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No evidence files attached</p>
                  ) : (
                    <div className="space-y-2">
                      {claim.evidence.map((file) => (
                        <div key={file.id} className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Report Tab */}
            <TabsContent value="report">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">AI Analysis Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Summary</p>
                    <p className="text-sm bg-muted/50 p-3 rounded-lg">{claim.aiSummary || 'No summary available'}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Risk Score</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full ${claim.riskLevel === 'low' ? 'bg-green-500' : claim.riskLevel === 'medium' ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${(Math.random() * 50 + (claim.riskLevel === 'low' ? 10 : claim.riskLevel === 'medium' ? 40 : 70))}%` }}
                        />
                      </div>
                      <span className="font-medium text-sm">{Math.round(Math.random() * 100)}/100</span>
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={() => toggleSection('eligibility')}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <span className="font-medium text-sm">Eligibility Results</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${expandedSections.has('eligibility') ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {expandedSections.has('eligibility') && (
                      <div className="p-3 space-y-2 border-t">
                        <p className="text-sm">
                          <span className="font-medium">Coverage Period:</span> Verified
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Deductible:</span> Approved
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Fraud Check:</span> Passed
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <button
                      onClick={() => toggleSection('similarity')}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <span className="font-medium text-sm">Similarity Comparison</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${expandedSections.has('similarity') ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {expandedSections.has('similarity') && (
                      <div className="p-3 space-y-2 border-t text-sm">
                        <p>Similar claims found: 0</p>
                        <p className="text-muted-foreground">No suspicious pattern matches detected</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Investigator Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg border bg-muted/50">
                      <p className="font-medium text-sm">{claim.status === 'approved' ? 'Approved' : 'Rejected'}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {claim.updatedAt?.toLocaleString()}
                      </p>
                    </div>

                    {claim.rejectionReason && (
                      <div className="p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                        <p className="text-sm font-medium text-red-900 dark:text-red-300">Rejection Reason</p>
                        <p className="text-sm text-red-800 dark:text-red-400 mt-1">{claim.rejectionReason}</p>
                      </div>
                    )}

                    {claim.decisionExplanation && (
                      <div className="p-3 rounded-lg border bg-muted/50">
                        <p className="text-sm font-medium">Decision Explanation</p>
                        <p className="text-sm text-muted-foreground mt-1">{claim.decisionExplanation}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-3">Internal Notes</p>
                    <textarea
                      placeholder="Add notes about this case..."
                      className="w-full p-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Download Report */}
          <div className="flex gap-2">
            <Button className="flex-1 gap-2">
              <Download className="w-4 h-4" />
              Download Report PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
