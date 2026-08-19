import { http, HttpResponse } from 'msw'
import type { ClaimStatus } from '../../shared/ui/StatusBadge'
import {
  assertPermission,
  computeStats,
  deleteClaim,
  getClaimById,
  queryClaims,
  updateClaim,
} from '../data/claimsStore'
import { getClaimDocuments } from '../data/documentsStore'

function parseNumber(value: string | null, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export const claimsHandlers = [
  http.get('/api/claims/stats', () => {
    return HttpResponse.json(computeStats())
  }),

  http.get('/api/claims', ({ request }) => {
    assertPermission(request, 'claims:read')

    const url = new URL(request.url)
    const page = parseNumber(url.searchParams.get('page'), 1)
    const pageSize = parseNumber(url.searchParams.get('pageSize'), 8)
    const sortBy = (url.searchParams.get('sortBy') ||
      'createdAt') as 'createdAt' | 'claimantName' | 'status'
    const sortDir = (url.searchParams.get('sortDir') || 'desc') as 'asc' | 'desc'
    const search = url.searchParams.get('search') || undefined
    const status = (url.searchParams.get('status') || '') as ClaimStatus | ''

    return HttpResponse.json(
      queryClaims({ page, pageSize, sortBy, sortDir, search, status }),
    )
  }),

  http.get('/api/claims/:id', ({ request, params }) => {
    assertPermission(request, 'claims:read')

    const claim = getClaimById(String(params.id))
    if (!claim) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const documents = getClaimDocuments(String(params.id))

    return HttpResponse.json({
      claim,
      documentCount: documents.length,
    })
  }),

  http.get('/api/claims/:id/documents', ({ request, params }) => {
    assertPermission(request, 'documents:read')

    const claim = getClaimById(String(params.id))
    if (!claim) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const documents = getClaimDocuments(String(params.id))

    return HttpResponse.json({ documents, total: documents.length })
  }),

  http.patch('/api/claims/:id', async ({ request, params }) => {
    assertPermission(request, 'claims:edit')

    const body = (await request.json()) as {
      assignee?: string
      status?: ClaimStatus
    }

    const updated = updateClaim(String(params.id), body)
    if (!updated) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    return HttpResponse.json(updated)
  }),

  http.delete('/api/claims/:id', ({ request, params }) => {
    assertPermission(request, 'claims:delete')

    const removed = deleteClaim(String(params.id))
    if (!removed) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    return HttpResponse.json({ success: true })
  }),
]
