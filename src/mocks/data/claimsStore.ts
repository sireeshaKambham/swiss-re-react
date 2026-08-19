import type { Claim, ClaimsStatsResponse, UpdateClaimPayload } from '../../features/claims/claims.types'
import type { ClaimStatus } from '../../shared/ui/StatusBadge'
import type { Permission, Role } from '../../features/auth/permissions'
import { hasPermission } from '../../features/auth/permissions'
import { generateClaims } from './generateClaims'

const TOTAL_CLAIMS = 20_000

let claimsDb: Claim[] = generateClaims(TOTAL_CLAIMS)

export function getClaimsDb(): Claim[] {
  return claimsDb
}

export function resetClaimsDb() {
  claimsDb = generateClaims(TOTAL_CLAIMS)
}

export function getRoleFromRequest(request: Request): Role {
  return (request.headers.get('X-Role') as Role) || 'viewer'
}

export function assertPermission(request: Request, permission: Permission) {
  const role = getRoleFromRequest(request)
  if (!hasPermission(role, permission)) {
    throw new Response(JSON.stringify({ message: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

export function computeStats(): ClaimsStatsResponse {
  const openClaims = claimsDb.filter((c) => c.status === 'open').length
  const inReviewNow = claimsDb.filter((c) => c.status === 'pending').length

  return {
    totalClaims: claimsDb.length,
    totalClaimsTrend: 16,
    openClaims,
    openClaimsTrend: -1,
    inReviewNow,
  }
}

type QueryClaimsParams = {
  page: number
  pageSize: number
  sortBy: 'createdAt' | 'claimantName' | 'status'
  sortDir: 'asc' | 'desc'
  search?: string
  status?: ClaimStatus | ''
}

export function queryClaims(params: QueryClaimsParams) {
  let filtered = [...claimsDb]

  if (params.search) {
    const term = params.search.toLowerCase()
    filtered = filtered.filter(
      (claim) =>
        claim.claimantName.toLowerCase().includes(term) ||
        claim.claimId.toLowerCase().includes(term) ||
        claim.assignee.toLowerCase().includes(term) ||
        claim.region.toLowerCase().includes(term) ||
        claim.channel.toLowerCase().includes(term),
    )
  }

  if (params.status) {
    filtered = filtered.filter((claim) => claim.status === params.status)
  }

  filtered.sort((a, b) => {
    let comparison = 0

    if (params.sortBy === 'createdAt') {
      comparison = a.createdAt.localeCompare(b.createdAt)
    } else if (params.sortBy === 'claimantName') {
      comparison = a.claimantName.localeCompare(b.claimantName)
    } else {
      comparison = a.status.localeCompare(b.status)
    }

    return params.sortDir === 'asc' ? comparison : -comparison
  })

  const total = filtered.length
  const start = (params.page - 1) * params.pageSize
  const data = filtered.slice(start, start + params.pageSize)

  return { data, total, page: params.page, pageSize: params.pageSize }
}

export function updateClaim(id: string, payload: UpdateClaimPayload): Claim | null {
  const index = claimsDb.findIndex((claim) => claim.id === id)
  if (index === -1) return null

  claimsDb[index] = { ...claimsDb[index]!, ...payload }
  return claimsDb[index]!
}

export function deleteClaim(id: string): boolean {
  const index = claimsDb.findIndex((claim) => claim.id === id)
  if (index === -1) return false

  claimsDb.splice(index, 1)
  return true
}

export function getClaimById(id: string): Claim | undefined {
  return claimsDb.find((claim) => claim.id === id)
}
