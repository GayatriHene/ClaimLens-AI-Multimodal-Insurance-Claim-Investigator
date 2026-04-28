'use client'

import { Badge } from '@/components/ui/badge'
import { ClaimStatus, RiskLevel, EligibilityStatus, AIJobStatus } from '@/lib/types'

const statusConfig: Record<ClaimStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: 'Draft', variant: 'outline' },
  submitted: { label: 'Submitted', variant: 'secondary' },
  processing: { label: 'Processing', variant: 'secondary' },
  in_review: { label: 'Under Review', variant: 'secondary' },
  review: { label: 'Under Review', variant: 'secondary' },
  approved: { label: 'Approved', variant: 'default' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  appealed: { label: 'Appealed', variant: 'outline' },
}

const riskConfig: Record<RiskLevel, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { label: 'Low Risk', variant: 'secondary' },
  medium: { label: 'Medium Risk', variant: 'secondary' },
  high: { label: 'High Risk', variant: 'destructive' },
  critical: { label: 'Critical Risk', variant: 'destructive' },
}

const eligibilityConfig: Record<EligibilityStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  eligible: { label: 'Eligible', variant: 'default' },
  ineligible: { label: 'Ineligible', variant: 'destructive' },
  pending_review: { label: 'Pending Review', variant: 'outline' },
  conditional: { label: 'Conditional', variant: 'secondary' },
}

const aiJobConfig: Record<AIJobStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  queued: { label: 'Queued', variant: 'outline' },
  processing: { label: 'Processing', variant: 'secondary' },
  completed: { label: 'Completed', variant: 'default' },
  failed: { label: 'Failed', variant: 'destructive' },
}

export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const config = riskConfig[level]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

export function EligibilityBadge({ status }: { status: EligibilityStatus }) {
  const config = eligibilityConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}

export function AIJobStatusBadge({ status }: { status: AIJobStatus }) {
  const config = aiJobConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
