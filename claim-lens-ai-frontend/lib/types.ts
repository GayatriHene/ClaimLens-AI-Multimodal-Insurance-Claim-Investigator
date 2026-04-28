export type UserRole = 'customer' | 'investigator'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

export type ClaimStatus = 'draft' | 'submitted' | 'processing' | 'in_review' | 'review' | 'approved' | 'rejected' | 'appealed'
export type EligibilityStatus = 'eligible' | 'ineligible' | 'pending_review' | 'conditional'
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'
export type AIJobStatus = 'queued' | 'processing' | 'completed' | 'failed'

export interface Claim {
  id: string
  policyNumber: string
  customerId: string
  claimType: string
  accidentDate: Date
  accidentTime: string
  description: string
  location: {
    latitude: number
    longitude: number
    address: string
    landmark?: string
  }
  status: ClaimStatus
  eligibility: EligibilityStatus
  riskLevel: RiskLevel
  aiJobStatus: AIJobStatus
  createdAt: Date
  updatedAt: Date
  evidence: EvidenceFile[]
  aiSummary?: string
  decisionExplanation?: string
  rejectionReason?: string
  estimatedAmount?: number
  approvedAmount?: number
  selectedInvestigatorId?: string
  assignmentType?: 'customer_selected' | 'auto_assigned'
  assignmentReason?: 'policy_opened' | 'rating_based' | 'availability' | 'workload_balanced'
}

export interface EvidenceFile {
  id: string
  claimId: string
  type: 'photo' | 'video' | 'invoice'
  fileName: string
  fileSize: number
  mimeType: string
  url: string
  uploadedAt: Date
  metadata?: Record<string, unknown>
}

export interface Policy {
  number: string
  holder: string
  coverageType: string
  coverageAmount: number
  deductible: number
  startDate: Date
  endDate: Date
}

export interface RuleResult {
  ruleId: string
  ruleName: string
  passed: boolean
  description: string
  evidence?: string
}

export interface AIReport {
  id: string
  claimId: string
  processedAt: Date
  summary: string
  riskScore: number
  suspicionFlags: string[]
  recommendedAction: 'approve' | 'reject' | 'manual_review'
  confidence: number
}

export interface SimilarityComparison {
  currentClaimId: string
  matchedClaimId?: string
  matchType: 'user_history' | 'global_match'
  similarityScore: number
  evidenceMatches: {
    type: string
    currentHash: string
    matchedHash: string
    similarity: number
  }[]
}

export interface InternalNote {
  id: string
  claimId: string
  investigatorId: string
  content: string
  createdAt: Date
}

export interface ClaimMetadata {
  totalEvidenceSize: number
  aiProcessingTimeMs: number
  lastReviewedBy?: string
  lastReviewedAt?: Date
  flagCount: number
  similarClaimsCount: number
}

export interface Investigator {
  id: string
  name: string
  email: string
  avatarUrl?: string
  rating: number
  reviewCount: number
  yearsExperience: number
  specialties: string[]
  availabilityStatus: 'available' | 'busy' | 'offline'
  todayAssigned: number
  dailyCapacity: number
  isPolicyOpeningInvestigator?: boolean
  approvalRate?: number
  avgReviewTimeHours?: number
  fraudDetectionRate?: number
  languagesSpoken?: string[]
  workingHours?: {
    start: string
    end: string
  }
}

export interface ClaimAssignment {
  claimId: string
  selectedInvestigatorId: string
  assignmentType: 'customer_selected' | 'auto_assigned'
  assignmentReason: 'policy_opened' | 'rating_based' | 'availability' | 'workload_balanced'
  assignedAt: Date
}
