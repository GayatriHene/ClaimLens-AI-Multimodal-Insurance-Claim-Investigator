import { Claim, ClaimStatus } from './types'

/**
 * Get status color for claim status
 */
export const getStatusColor = (status: ClaimStatus): string => {
  const colors: Record<ClaimStatus, string> = {
    draft: 'bg-gray-100 text-gray-700',
    submitted: 'bg-blue-100 text-blue-700',
    processing: 'bg-indigo-100 text-indigo-700',
    review: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    appealed: 'bg-orange-100 text-orange-700',
  }
  return colors[status] || colors.draft
}

/**
 * Format claim amount with currency
 */
export const formatClaimAmount = (amount: number | undefined): string => {
  if (!amount) return 'Pending'
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

/**
 * Get claim progress percentage
 */
export const getClaimProgress = (status: ClaimStatus): number => {
  const progress: Record<ClaimStatus, number> = {
    draft: 0,
    submitted: 25,
    processing: 50,
    review: 75,
    approved: 100,
    rejected: 100,
    appealed: 50,
  }
  return progress[status] || 0
}

/**
 * Check if claim requires action
 */
export const claimRequiresAction = (claim: Claim): boolean => {
  return claim.status === 'submitted' || claim.status === 'review' || claim.status === 'appealed'
}

/**
 * Get next recommended action for claim
 */
export const getRecommendedAction = (claim: Claim): string => {
  switch (claim.status) {
    case 'draft':
      return 'Complete and submit claim'
    case 'submitted':
      return 'Awaiting review'
    case 'processing':
      return 'AI analysis in progress'
    case 'review':
      return 'Under investigator review'
    case 'approved':
      return 'Claim approved'
    case 'rejected':
      return 'Request appeal or resubmit'
    case 'appealed':
      return 'Appeal under review'
    default:
      return 'Unknown'
  }
}

/**
 * Format file size in readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
