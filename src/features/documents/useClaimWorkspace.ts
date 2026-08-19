import { useQuery } from '@tanstack/react-query'
import { apiGet } from '../../shared/api/apiClient'
import { queryKeys } from '../../shared/api/queryKeys'
import type { ClaimDetailResponse, ClaimDocumentsResponse } from './documents.types'

export function useClaimDetail(claimId: string) {
  return useQuery({
    queryKey: queryKeys.claims.detail(claimId),
    queryFn: ({ signal }) =>
      apiGet<ClaimDetailResponse>(`/api/claims/${claimId}`, { signal }),
    enabled: Boolean(claimId),
  })
}

export function useClaimDocuments(claimId: string) {
  return useQuery({
    queryKey: queryKeys.claims.documents(claimId),
    queryFn: ({ signal }) =>
      apiGet<ClaimDocumentsResponse>(`/api/claims/${claimId}/documents`, { signal }),
    enabled: Boolean(claimId),
  })
}
