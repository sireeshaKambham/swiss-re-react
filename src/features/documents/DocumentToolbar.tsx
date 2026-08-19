import { PermissionGate } from '../auth/PermissionGate'
import { formatBytes } from './useDocumentQuery'
import type { DocumentMetadata } from './documents.types'
import styles from './DocumentToolbar.module.css'

type DocumentToolbarProps = {
  metadata: DocumentMetadata
  currentPage: number
  totalPages: number
  zoom: number
  isLoading?: boolean
  annotateMode?: boolean
  onPrev: () => void
  onNext: () => void
  onPageChange: (page: number) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onCancel?: () => void
  onDownload: () => void
  onToggleAnnotate?: () => void
  onOpenOperations?: () => void
  onDeletePage?: () => void
}

export function DocumentToolbar({
  metadata,
  currentPage,
  totalPages,
  zoom,
  isLoading = false,
  annotateMode = false,
  onPrev,
  onNext,
  onPageChange,
  onZoomIn,
  onZoomOut,
  onCancel,
  onDownload,
  onToggleAnnotate,
  onOpenOperations,
  onDeletePage,
}: DocumentToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.info}>
        <p className={styles.title}>{metadata.name}</p>
        <p className={styles.meta}>
          {formatBytes(metadata.sizeBytes)} · {totalPages} pages · PDF
        </p>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.btn} onClick={onPrev} disabled={currentPage <= 1 || isLoading}>
          ‹
        </button>
        <input
          className={styles.pageInput}
          type="number"
          min={1}
          max={totalPages}
          value={currentPage}
          onChange={(e) => {
            const next = Number(e.target.value)
            if (Number.isFinite(next)) onPageChange(next)
          }}
          aria-label="Current page"
        />
        <span className={styles.pageLabel}>/ {totalPages}</span>
        <button
          type="button"
          className={styles.btn}
          onClick={onNext}
          disabled={currentPage >= totalPages || isLoading}
        >
          ›
        </button>
        <span className={styles.divider} aria-hidden="true" />
        <button type="button" className={styles.btn} onClick={onZoomOut} disabled={zoom <= 0.75}>
          −
        </button>
        <span className={styles.pageLabel}>{Math.round(zoom * 100)}%</span>
        <button type="button" className={styles.btn} onClick={onZoomIn} disabled={zoom >= 2}>
          +
        </button>
        <span className={styles.divider} aria-hidden="true" />
        <PermissionGate permission="documents:annotate" mode="disable">
          <button
            type="button"
            className={annotateMode ? styles.btnActive : styles.btn}
            onClick={onToggleAnnotate}
          >
            Annotate
          </button>
        </PermissionGate>
        <PermissionGate permission="documents:split" mode="hide">
          <button type="button" className={styles.btnPrimary} onClick={onOpenOperations}>
            Split / Merge
          </button>
        </PermissionGate>
        <PermissionGate permission="documents:split" mode="disable">
          <button type="button" className={styles.btnDanger} onClick={onDeletePage}>
            Delete page
          </button>
        </PermissionGate>
        {isLoading && onCancel && (
          <button type="button" className={styles.btn} onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="button" className={styles.btnPrimary} onClick={onDownload}>
          Download
        </button>
      </div>
    </div>
  )
}
