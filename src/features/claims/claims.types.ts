import type { ClaimStatus } from '../../shared/ui/StatusBadge'

export type Claim = {
  id: string
  claimantName: string
  channel: 'Email' | 'SFTP' | 'Portal'
  claimId: string
  assignee: string
  region: string
  status: ClaimStatus
  createdAt: string
}

export type ClaimsListParams = {
  page: number
  pageSize: number
  sortBy: 'createdAt' | 'claimantName' | 'status'
  sortDir: 'asc' | 'desc'
  search?: string
  status?: ClaimStatus | ''
}

export type ClaimsListResponse = {
  data: Claim[]
  total: number
  page: number
  pageSize: number
}

export type ClaimsStatsResponse = {
  totalClaims: number
  totalClaimsTrend: number
  openClaims: number
  openClaimsTrend: number
  inReviewNow: number
}

export type UpdateClaimPayload = {
  assignee?: string
  status?: ClaimStatus
}

export const CLAIMS_PAGE_SIZE = 8
