import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPost } from '../../shared/api/apiClient'
import { queryKeys } from '../../shared/api/queryKeys'
import type {
  Annotation,
  AnnotationsResponse,
  CreateAnnotationPayload,
  DocumentMetadata,
  JobResponse,
  JobStartResponse,
  MergeDocumentsPayload,
  SplitDocumentPayload,
} from './documents.types'

export function useDocumentMetadata(documentId?: string) {
  return useQuery({
    queryKey: queryKeys.documents.metadata(documentId ?? ''),
    queryFn: ({ signal }) =>
      apiGet<DocumentMetadata>(`/api/documents/${documentId}/metadata`, { signal }),
    enabled: Boolean(documentId),
    staleTime: 60_000,
  })
}

export async function fetchDocumentPage(
  documentId: string,
  pageNum: number,
  signal?: AbortSignal,
) {
  return apiGet<{ pageNum: number; totalPages: number; pdfSourceUrl: string }>(
    `/api/documents/${documentId}/pages/${pageNum}`,
    { signal },
  )
}

export function useDocumentAnnotations(documentId?: string, pageNum?: number) {
  return useQuery({
    queryKey: queryKeys.documents.annotations(documentId ?? '', pageNum),
    queryFn: ({ signal }) => {
      const qs = pageNum ? `?pageNum=${pageNum}` : ''
      return apiGet<AnnotationsResponse>(
        `/api/documents/${documentId}/annotations${qs}`,
        { signal },
      )
    },
    enabled: Boolean(documentId),
  })
}

export function useCreateAnnotation(documentId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAnnotationPayload) =>
      apiPost<Annotation>(`/api/documents/${documentId}/annotations`, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.documents.annotations(documentId, payload.pageNum),
      })

      const previous = queryClient.getQueryData<AnnotationsResponse>(
        queryKeys.documents.annotations(documentId, payload.pageNum),
      )

      const optimistic: Annotation = {
        id: `temp-${Date.now()}`,
        documentId,
        ...payload,
        createdAt: new Date().toISOString(),
      }

      queryClient.setQueryData<AnnotationsResponse>(
        queryKeys.documents.annotations(documentId, payload.pageNum),
        {
          annotations: [...(previous?.annotations ?? []), optimistic],
        },
      )

      return { previous, optimisticId: optimistic.id }
    },
    onError: (_err, payload, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          queryKeys.documents.annotations(documentId, payload.pageNum),
          context.previous,
        )
      }
    },
    onSuccess: (data, payload, context) => {
      const current = queryClient.getQueryData<AnnotationsResponse>(
        queryKeys.documents.annotations(documentId, payload.pageNum),
      )
      queryClient.setQueryData<AnnotationsResponse>(
        queryKeys.documents.annotations(documentId, payload.pageNum),
        {
          annotations: (current?.annotations ?? [])
            .filter((item) => item.id !== context?.optimisticId)
            .concat(data),
        },
      )
    },
    onSettled: (_data, _err, payload) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.documents.annotations(documentId, payload.pageNum),
      })
    },
  })
}

export function useSplitDocument() {
  return useMutation({
    mutationFn: ({ documentId, payload }: { documentId: string; payload: SplitDocumentPayload }) =>
      apiPost<JobStartResponse>(`/api/documents/${documentId}/split`, payload),
  })
}

export function useMergeDocuments() {
  return useMutation({
    mutationFn: (payload: MergeDocumentsPayload) =>
      apiPost<JobStartResponse>('/api/documents/merge', payload),
  })
}

export function useDeletePage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ documentId, pageNum }: { documentId: string; pageNum: number }) =>
      apiDelete<DocumentMetadata>(`/api/documents/${documentId}/pages/${pageNum}`),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.documents.metadata(data.id), data)
      queryClient.invalidateQueries({ queryKey: queryKeys.claims.all })
      queryClient.invalidateQueries({
        queryKey: queryKeys.documents.annotations(data.id),
      })
    },
  })
}

export function useJob(jobId?: string, enabled = false) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(jobId ?? ''),
    queryFn: ({ signal }) => apiGet<JobResponse>(`/api/jobs/${jobId}`, { signal }),
    enabled: Boolean(jobId) && enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status === 'completed' || status === 'failed' || status === 'cancelled') {
        return false
      }
      return 500
    },
  })
}

export function useCancelJob() {
  return useMutation({
    mutationFn: (jobId: string) => apiPost<{ id: string; status: string; progress: number }>(
      `/api/jobs/${jobId}/cancel`,
    ),
  })
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`
}

export { formatBytes }
