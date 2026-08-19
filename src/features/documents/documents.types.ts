import type { Claim } from '../claims/claims.types'

export type DocumentSummary = {
  id: string
  claimId: string
  name: string
  pageCount: number
  sizeBytes: number
  mimeType: 'application/pdf'
}

export type ClaimDocumentsResponse = {
  documents: DocumentSummary[]
  total: number
}

export type DocumentPageResponse = {
  pageNum: number
  totalPages: number
  pdfSourceUrl: string
}

export type Annotation = {
  id: string
  documentId: string
  pageNum: number
  x: number
  y: number
  text: string
  author: string
  createdAt: string
}

export type AnnotationsResponse = {
  annotations: Annotation[]
}

export type CreateAnnotationPayload = {
  pageNum: number
  x: number
  y: number
  text: string
  author: string
}

export type SplitDocumentPayload = {
  startPage: number
  endPage: number
}

export type MergeDocumentsPayload = {
  documentIds: string[]
}

export type JobResponse = {
  id: string
  type: 'split' | 'merge'
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  progress: number
  result?: {
    newDocumentId?: string
    message?: string
  }
  error?: string
}

export type JobStartResponse = {
  jobId: string
}

export type DocumentMetadata = DocumentSummary & {
  createdAt: string
}

export type ClaimDetailResponse = {
  claim: Claim
  documentCount: number
}
