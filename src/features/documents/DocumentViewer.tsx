import './pdfSetup'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { getDocument, SAMPLE_PDF_URL } from './pdfSetup'
import type { DocumentSummary } from './documents.types'
import { useAuth } from '../auth/AuthProvider'
import { useToast } from '../../shared/ui/Toast'
import { DocumentToolbar } from './DocumentToolbar'
import { ThumbnailSidebar } from './ThumbnailSidebar'
import { AnnotationLayer } from './AnnotationLayer'
import { SplitMergePanel } from './SplitMergePanel'
import { JobProgressModal } from './JobProgressModal'
import {
  fetchDocumentPage,
  useCancelJob,
  useCreateAnnotation,
  useDeletePage,
  useDocumentAnnotations,
  useDocumentMetadata,
  useJob,
  useMergeDocuments,
  useSplitDocument,
} from './useDocumentQuery'
import {
  clearDocumentPageCache,
  getCachedPageImage,
  setCachedPageImage,
} from './pageCache'
import { queryKeys } from '../../shared/api/queryKeys'
import styles from './DocumentViewer.module.css'

const ZOOM_LEVELS = [0.75, 1, 1.25, 1.5, 2]
const THUMB_SCALE = 0.18

type DocumentViewerProps = {
  document?: DocumentSummary
  allDocuments?: DocumentSummary[]
  onDocumentsChanged?: () => void
}

async function renderPdfPage(
  pdfDoc: PDFDocumentProxy,
  pageNum: number,
  scale: number,
): Promise<string> {
  const pdfPageCount = pdfDoc.numPages
  const mappedPage = ((pageNum - 1) % pdfPageCount) + 1
  const page = await pdfDoc.getPage(mappedPage)
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = viewport.width
  canvas.height = viewport.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas not supported')

  await page.render({ canvas, canvasContext: context, viewport }).promise
  page.cleanup()
  return canvas.toDataURL('image/png')
}

export function DocumentViewer({
  document: selectedDocument,
  allDocuments = [],
  onDocumentsChanged,
}: DocumentViewerProps) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { showToast } = useToast()
  const documentId = selectedDocument?.id
  const metadataQuery = useDocumentMetadata(documentId)
  const metadata = metadataQuery.data ?? selectedDocument

  const [currentPage, setCurrentPage] = useState(1)
  const [zoomIndex, setZoomIndex] = useState(1)
  const [pageImage, setPageImage] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('')
  const [isPageLoading, setIsPageLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [annotateMode, setAnnotateMode] = useState(false)
  const [showOperations, setShowOperations] = useState(false)
  const [activeJobId, setActiveJobId] = useState<string>()
  const [jobTitle, setJobTitle] = useState('Processing document')

  const pdfDocRef = useRef<PDFDocumentProxy | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const loadTokenRef = useRef(0)
  const notifiedJobRef = useRef<string | undefined>(undefined)

  const annotationsQuery = useDocumentAnnotations(documentId, currentPage)
  const createAnnotation = useCreateAnnotation(documentId ?? '')
  const splitDocument = useSplitDocument()
  const mergeDocuments = useMergeDocuments()
  const deletePage = useDeletePage()
  const cancelJob = useCancelJob()
  const jobQuery = useJob(activeJobId, Boolean(activeJobId))

  const zoom = ZOOM_LEVELS[zoomIndex] ?? 1
  const totalPages = metadata?.pageCount ?? 1

  const cancelInFlight = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
  }, [])

  const refreshDocuments = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.claims.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.documents.metadata(documentId ?? '') })
    onDocumentsChanged?.()
  }, [documentId, onDocumentsChanged, queryClient])

  const ensurePdfDoc = useCallback(async (signal: AbortSignal) => {
    if (pdfDocRef.current) return pdfDocRef.current

    setStatusText('Initializing PDF engine…')
    setProgress(20)

    const task = getDocument({ url: SAMPLE_PDF_URL, verbosity: 0 })
    signal.addEventListener('abort', () => task.destroy())

    const pdfDoc = await task.promise
    if (signal.aborted) {
      void pdfDoc.cleanup()
      throw new DOMException('Aborted', 'AbortError')
    }

    pdfDocRef.current = pdfDoc
    setProgress(45)
    return pdfDoc
  }, [])

  const loadPage = useCallback(
    async (pageNum: number, scale: number) => {
      if (!documentId || !metadata) return

      const token = ++loadTokenRef.current
      cancelInFlight()
      const controller = new AbortController()
      abortRef.current = controller

      setError(null)
      setIsPageLoading(true)
      setProgress(8)
      setStatusText(`Fetching page ${pageNum}…`)

      const cached = getCachedPageImage(documentId, pageNum)
      if (cached) {
        setPageImage(cached)
        setProgress(100)
        setIsPageLoading(false)
        return
      }

      try {
        await fetchDocumentPage(documentId, pageNum, controller.signal)
        if (token !== loadTokenRef.current) return

        setProgress(55)
        setStatusText(`Rendering page ${pageNum}…`)

        const pdfDoc = await ensurePdfDoc(controller.signal)
        if (token !== loadTokenRef.current) return

        const dataUrl = await renderPdfPage(pdfDoc, pageNum, scale)
        if (token !== loadTokenRef.current) return

        setCachedPageImage(documentId, pageNum, dataUrl)
        setPageImage(dataUrl)
        setProgress(100)
        setStatusText('')

        const neighbors = [pageNum - 1, pageNum + 1].filter(
          (p) => p >= 1 && p <= metadata.pageCount,
        )
        neighbors.forEach(async (neighbor) => {
          if (getCachedPageImage(documentId, neighbor)) return
          try {
            await fetchDocumentPage(documentId, neighbor)
            const thumb = await renderPdfPage(pdfDoc, neighbor, scale)
            setCachedPageImage(documentId, neighbor, thumb)
          } catch {
            // Prefetch failures are non-blocking
          }
        })
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Failed to load page')
        setPageImage(null)
      } finally {
        if (token === loadTokenRef.current) {
          setIsPageLoading(false)
        }
      }
    },
    [cancelInFlight, documentId, ensurePdfDoc, metadata],
  )

  useEffect(() => {
    if (!documentId) {
      setPageImage(null)
      setCurrentPage(1)
      setError(null)
      setAnnotateMode(false)
      return
    }

    setCurrentPage(1)
    setPageImage(null)
    setError(null)
    setAnnotateMode(false)
    clearDocumentPageCache(documentId)
    cancelInFlight()
    void pdfDocRef.current?.cleanup()
    pdfDocRef.current = null
  }, [documentId, cancelInFlight])

  useEffect(() => {
    if (!documentId || !metadata) return
    loadPage(currentPage, zoom)
  }, [documentId, metadata, currentPage, zoom, loadPage])

  useEffect(() => () => {
    cancelInFlight()
    void pdfDocRef.current?.cleanup()
    pdfDocRef.current = null
  }, [cancelInFlight])

  useEffect(() => {
    if (!activeJobId || !jobQuery.data) return
    if (notifiedJobRef.current === activeJobId) return

    if (jobQuery.data.status === 'completed') {
      notifiedJobRef.current = activeJobId
      showToast(`${jobTitle} completed successfully`, 'success')
      refreshDocuments()
    } else if (jobQuery.data.status === 'failed') {
      notifiedJobRef.current = activeJobId
      showToast(`${jobTitle} failed`, 'error')
    }
  }, [activeJobId, jobQuery.data, jobTitle, refreshDocuments, showToast])

  const getThumbnail = useCallback(
    async (pageNum: number) => {
      if (!documentId || !metadata) return null

      const cached = getCachedPageImage(documentId, pageNum)
      if (cached) return cached

      try {
        await fetchDocumentPage(documentId, pageNum)
        const pdfDoc = await ensurePdfDoc(new AbortController().signal)
        const dataUrl = await renderPdfPage(pdfDoc, pageNum, THUMB_SCALE)
        setCachedPageImage(documentId, pageNum, dataUrl)
        return dataUrl
      } catch {
        return null
      }
    },
    [documentId, ensurePdfDoc, metadata],
  )

  const handleAddAnnotation = (x: number, y: number) => {
    if (!documentId) return
    const text = window.prompt('Add comment:')
    if (!text?.trim()) return

    createAnnotation.mutate(
      {
        pageNum: currentPage,
        x,
        y,
        text: text.trim(),
        author: user.name,
      },
      {
        onSuccess: () => showToast('Comment added', 'success'),
        onError: (err) =>
          showToast(err instanceof Error ? err.message : 'Failed to add comment', 'error'),
      },
    )
  }

  const handleSplit = async (startPage: number, endPage: number) => {
    if (!documentId) return
    setShowOperations(false)
    setJobTitle('Splitting document')
    notifiedJobRef.current = undefined
    const result = await splitDocument.mutateAsync({
      documentId,
      payload: { startPage, endPage },
    })
    setActiveJobId(result.jobId)
  }

  const handleMerge = async (documentIds: string[]) => {
    setShowOperations(false)
    setJobTitle('Merging documents')
    notifiedJobRef.current = undefined
    const result = await mergeDocuments.mutateAsync({ documentIds })
    setActiveJobId(result.jobId)
  }

  const handleDeletePage = async () => {
    if (!documentId) return
    if (!window.confirm(`Delete page ${currentPage}?`)) return

    try {
      await deletePage.mutateAsync({ documentId, pageNum: currentPage })
      showToast(`Page ${currentPage} deleted`, 'success')
      clearDocumentPageCache(documentId)
      setCurrentPage((page) => Math.max(1, Math.min(page, totalPages - 1)))
      refreshDocuments()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete page', 'error')
    }
  }

  if (!selectedDocument || !metadata) {
    return (
      <section className={styles.viewer} aria-label="Document viewer">
        <div className={styles.empty}>Select a document to preview</div>
      </section>
    )
  }

  if (metadataQuery.isError) {
    return (
      <section className={styles.viewer} aria-label="Document viewer">
        <div className={styles.error}>
          <p>{metadataQuery.error instanceof Error ? metadataQuery.error.message : 'Failed to load metadata'}</p>
          <button type="button" className={styles.retryBtn} onClick={() => metadataQuery.refetch()}>
            Retry
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.viewer} aria-label="Document viewer">
      <DocumentToolbar
        metadata={
          metadataQuery.data ?? {
            ...selectedDocument,
            createdAt: new Date().toISOString(),
          }
        }
        currentPage={currentPage}
        totalPages={totalPages}
        zoom={zoom}
        isLoading={isPageLoading || metadataQuery.isLoading}
        annotateMode={annotateMode}
        onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
        onPageChange={(page) =>
          setCurrentPage(Math.min(totalPages, Math.max(1, page)))
        }
        onZoomIn={() => setZoomIndex((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1))}
        onZoomOut={() => setZoomIndex((i) => Math.max(0, i - 1))}
        onCancel={cancelInFlight}
        onToggleAnnotate={() => setAnnotateMode((mode) => !mode)}
        onOpenOperations={() => setShowOperations(true)}
        onDeletePage={handleDeletePage}
        onDownload={() => {
          const link = window.document.createElement('a')
          link.href = SAMPLE_PDF_URL
          link.download = `${metadata.claimId}-sample.pdf`
          link.click()
        }}
      />

      <div className={styles.body}>
        <ThumbnailSidebar
          documentId={documentId!}
          totalPages={totalPages}
          currentPage={currentPage}
          onSelect={setCurrentPage}
          getThumbnail={getThumbnail}
        />
        <div className={styles.canvasWrap}>
          {error ? (
            <div className={styles.error}>
              <p>{error}</p>
              <button
                type="button"
                className={styles.retryBtn}
                onClick={() => loadPage(currentPage, zoom)}
              >
                Retry
              </button>
            </div>
          ) : pageImage ? (
            <div className={styles.pageStage}>
              <img src={pageImage} alt={`Page ${currentPage}`} className={styles.pageImage} />
              <AnnotationLayer
                annotations={annotationsQuery.data?.annotations ?? []}
                annotateMode={annotateMode}
                onAddAnnotation={handleAddAnnotation}
              />
            </div>
          ) : (
            <p className={styles.hint}>Loading page…</p>
          )}

          {isPageLoading && (
            <div className={styles.progressWrap}>
              <div className={styles.progressLabel}>
                <span>{statusText || 'Loading…'}</span>
                <span>{progress}%</span>
              </div>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {showOperations && (
        <SplitMergePanel
          currentDocument={metadataQuery.data ?? selectedDocument}
          allDocuments={allDocuments.length ? allDocuments : [selectedDocument]}
          onClose={() => setShowOperations(false)}
          onSplit={handleSplit}
          onMerge={handleMerge}
        />
      )}

      <JobProgressModal
        job={jobQuery.data}
        title={jobTitle}
        onCancel={() => {
          if (activeJobId) cancelJob.mutate(activeJobId)
        }}
        onClose={() => {
          setActiveJobId(undefined)
          refreshDocuments()
        }}
        onRetry={() => {
          setActiveJobId(undefined)
          setShowOperations(true)
        }}
      />
    </section>
  )
}
