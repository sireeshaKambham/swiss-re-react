import type { DocumentSummary } from '../../features/documents/documents.types'
import { getDocumentsForClaim } from './sampleDocuments'

const claimDocumentsCache = new Map<string, DocumentSummary[]>()

export function getClaimDocuments(claimId: string): DocumentSummary[] {
  if (!claimDocumentsCache.has(claimId)) {
    claimDocumentsCache.set(claimId, getDocumentsForClaim(claimId))
  }
  return claimDocumentsCache.get(claimId)!
}

export function getDocumentByIdMutable(documentId: string): DocumentSummary | undefined {
  const match = documentId.match(/^doc-(\d+)-/)
  if (!match) return undefined

  const claimId = match[1]!
  return getClaimDocuments(claimId).find((doc) => doc.id === documentId)
}

export function updateDocument(documentId: string, patch: Partial<DocumentSummary>) {
  const doc = getDocumentByIdMutable(documentId)
  if (!doc) return null
  Object.assign(doc, patch)
  return doc
}

export function addDocument(claimId: string, document: DocumentSummary) {
  const docs = getClaimDocuments(claimId)
  docs.push(document)
  return document
}

export function createSplitDocument(
  source: DocumentSummary,
  startPage: number,
  endPage: number,
): DocumentSummary {
  const pageCount = endPage - startPage + 1
  const newDoc: DocumentSummary = {
    id: `doc-${source.claimId}-split-${Date.now()}`,
    claimId: source.claimId,
    name: `${source.name} (Split ${startPage}-${endPage})`,
    pageCount,
    sizeBytes: Math.round((source.sizeBytes * pageCount) / source.pageCount),
    mimeType: 'application/pdf',
  }
  addDocument(source.claimId, newDoc)
  return newDoc
}

export function createMergedDocument(sources: DocumentSummary[]): DocumentSummary {
  const claimId = sources[0]!.claimId
  const pageCount = sources.reduce((sum, doc) => sum + doc.pageCount, 0)
  const sizeBytes = sources.reduce((sum, doc) => sum + doc.sizeBytes, 0)
  const newDoc: DocumentSummary = {
    id: `doc-${claimId}-merge-${Date.now()}`,
    claimId,
    name: `Merged — ${sources.map((d) => d.name.split('—')[0]?.trim()).join(' + ')}`,
    pageCount,
    sizeBytes,
    mimeType: 'application/pdf',
  }
  addDocument(claimId, newDoc)
  return newDoc
}

export function resetClaimDocuments(claimId: string) {
  claimDocumentsCache.set(claimId, getDocumentsForClaim(claimId))
}
