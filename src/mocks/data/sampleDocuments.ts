import type { DocumentSummary } from '../../features/documents/documents.types'

const DOCUMENT_NAMES = [
  'Policy Declaration',
  'Claim Form',
  'Medical Report',
  'Damage Assessment',
  'Supporting Photos Bundle',
]

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

export function getDocumentsForClaim(claimId: string): DocumentSummary[] {
  const seed = Number(claimId) || 1
  const count = 1 + Math.floor(seededRandom(seed) * 3)

  return Array.from({ length: count }, (_, index) => {
    const docSeed = seed * 100 + index
    const pageCount = 50 + Math.floor(seededRandom(docSeed) * 450)
    const sizeMb = 100 + Math.floor(seededRandom(docSeed * 2) * 900)
    const name = DOCUMENT_NAMES[index % DOCUMENT_NAMES.length]!

    return {
      id: `doc-${claimId}-${index + 1}`,
      claimId,
      name: `${name} — ${claimId.padStart(5, '0')}`,
      pageCount,
      sizeBytes: sizeMb * 1024 * 1024,
      mimeType: 'application/pdf' as const,
    }
  })
}

export function getDocumentById(documentId: string): DocumentSummary | undefined {
  const match = documentId.match(/^doc-(\d+)-(\d+)$/)
  if (!match) return undefined

  const claimId = match[1]!
  const documents = getDocumentsForClaim(claimId)
  return documents.find((doc) => doc.id === documentId)
}
