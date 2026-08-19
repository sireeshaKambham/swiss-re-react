import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from '../../app/AppShell'
import { ErrorBoundary } from '../../shared/ui/ErrorBoundary'
import {
  ClaimSummaryStrip,
  WorkspaceBreadcrumb,
} from './ClaimSummaryStrip'
import { DocumentListPanel } from './DocumentListPanel'
import { DocumentViewer } from './DocumentViewer'
import { useClaimDetail, useClaimDocuments } from './useClaimWorkspace'
import styles from './DocumentWorkspacePage.module.css'

function SummarySkeleton() {
  return (
    <div className={styles.summarySkeleton} aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className={styles.summarySkeletonItem} />
      ))}
    </div>
  )
}

export function DocumentWorkspacePage() {
  const { claimId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const returnTo = searchParams.get('returnTo') || '/claims'

  const claimQuery = useClaimDetail(claimId)
  const documentsQuery = useClaimDocuments(claimId)

  const documents = documentsQuery.data?.documents ?? []
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>()

  useEffect(() => {
    if (documents.length > 0 && !selectedDocumentId) {
      setSelectedDocumentId(documents[0]!.id)
    }
  }, [documents, selectedDocumentId])

  useEffect(() => {
    setSelectedDocumentId(undefined)
  }, [claimId])

  const selectedDocument = documents.find((doc) => doc.id === selectedDocumentId)
  const isLoading = claimQuery.isLoading || documentsQuery.isLoading
  const isError = claimQuery.isError || documentsQuery.isError
  const errorMessage =
    (claimQuery.error instanceof Error && claimQuery.error.message) ||
    (documentsQuery.error instanceof Error && documentsQuery.error.message) ||
    'Failed to load workspace'

  const handleRetry = () => {
    claimQuery.refetch()
    documentsQuery.refetch()
  }

  return (
    <AppShell>
      <section className={styles.page}>
        <WorkspaceBreadcrumb
          claimIdLabel={
            claimQuery.data?.claim.claimId ?? (isLoading ? 'Loading…' : 'Unknown')
          }
          returnTo={returnTo}
        />

        {isLoading && (
          <>
            <SummarySkeleton />
            <div className={styles.workspace}>
              <DocumentListPanel documents={[]} onSelect={() => {}} isLoading />
              <ErrorBoundary title="Document viewer unavailable">
                <DocumentViewer />
              </ErrorBoundary>
            </div>
          </>
        )}

        {isError && !isLoading && (
          <div className={styles.errorBox}>
            <p>{errorMessage}</p>
            <div className={styles.errorActions}>
              <button type="button" className={styles.retryBtn} onClick={handleRetry}>
                Retry
              </button>
              <Link to={returnTo} className={styles.backBtn}>
                ← Back to claims
              </Link>
            </div>
          </div>
        )}

        {!isLoading && !isError && claimQuery.data && (
          <>
            <ClaimSummaryStrip
              claim={claimQuery.data.claim}
              documentCount={claimQuery.data.documentCount}
            />
            <div className={styles.workspace}>
              <DocumentListPanel
                documents={documents}
                selectedId={selectedDocumentId}
                onSelect={setSelectedDocumentId}
              />
              <ErrorBoundary
                key={selectedDocumentId}
                title="Document viewer unavailable"
              >
                <DocumentViewer
                  document={selectedDocument}
                  allDocuments={documents}
                  onDocumentsChanged={() => documentsQuery.refetch()}
                />
              </ErrorBoundary>
            </div>
          </>
        )}
      </section>
    </AppShell>
  )
}
