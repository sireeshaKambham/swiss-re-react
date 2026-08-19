export const queryKeys = {
  claims: {
    all: ['claims'] as const,
    list: (params: Record<string, unknown>) => ['claims', 'list', params] as const,
    stats: ['claims', 'stats'] as const,
    detail: (id: string) => ['claims', 'detail', id] as const,
    documents: (id: string) => ['claims', 'documents', id] as const,
  },
  documents: {
    metadata: (id: string) => ['documents', 'metadata', id] as const,
    annotations: (id: string, pageNum?: number) =>
      ['documents', 'annotations', id, pageNum ?? 'all'] as const,
  },
  jobs: {
    detail: (id: string) => ['jobs', id] as const,
  },
}
