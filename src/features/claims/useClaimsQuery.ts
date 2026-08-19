import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPatch } from '../../shared/api/apiClient'
import { queryKeys } from '../../shared/api/queryKeys'
import type {
  Claim,
  ClaimsListParams,
  ClaimsListResponse,
  ClaimsStatsResponse,
  UpdateClaimPayload,
} from './claims.types'

function buildClaimsUrl(params: ClaimsListParams) {
  const searchParams = new URLSearchParams()
  searchParams.set('page', String(params.page))
  searchParams.set('pageSize', String(params.pageSize))
  searchParams.set('sortBy', params.sortBy)
  searchParams.set('sortDir', params.sortDir)
  if (params.search) searchParams.set('search', params.search)
  if (params.status) searchParams.set('status', params.status)
  return `/api/claims?${searchParams.toString()}`
}

export function useClaimsQuery(params: ClaimsListParams) {
  return useQuery({
    queryKey: queryKeys.claims.list(params),
    queryFn: ({ signal }) => apiGet<ClaimsListResponse>(buildClaimsUrl(params), { signal }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  })
}

export function useClaimsStats() {
  return useQuery({
    queryKey: queryKeys.claims.stats,
    queryFn: ({ signal }) => apiGet<ClaimsStatsResponse>('/api/claims/stats', { signal }),
    staleTime: 30_000,
  })
}

export function useUpdateClaim() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateClaimPayload }) =>
      apiPatch<Claim>(`/api/claims/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.claims.all })
    },
  })
}

export function useDeleteClaim() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => apiDelete<{ success: boolean }>(`/api/claims/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.claims.all })
    },
  })
}
