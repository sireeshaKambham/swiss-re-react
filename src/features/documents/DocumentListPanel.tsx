import type { DocumentSummary } from './documents.types'
import { formatBytes } from './useDocumentQuery'
import styles from './DocumentListPanel.module.css'

type DocumentListPanelProps = {
  documents: DocumentSummary[]
  selectedId?: string
  onSelect: (documentId: string) => void
  isLoading?: boolean
}

export function DocumentListPanel({
  documents,
  selectedId,
  onSelect,
  isLoading = false,
}: DocumentListPanelProps) {
  return (
    <aside className={styles.panel} aria-label="Claim documents">
      <div className={styles.header}>
        <h2 className={styles.title}>Documents</h2>
        <p className={styles.subtitle}>
          {isLoading ? 'Loading…' : `${documents.length} linked file(s)`}
        </p>
      </div>
      <div className={styles.list} role="listbox" aria-label="Select a document">
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className={styles.skeletonItem} />
          ))}
        {!isLoading &&
          documents.map((doc) => (
            <button
              key={doc.id}
              type="button"
              role="option"
              aria-selected={selectedId === doc.id}
              className={selectedId === doc.id ? styles.itemActive : styles.item}
              onClick={() => onSelect(doc.id)}
            >
              <span className={styles.docName}>{doc.name}</span>
              <span className={styles.docMeta}>
                {formatBytes(doc.sizeBytes)} · {doc.pageCount} pages
              </span>
            </button>
          ))}
      </div>
    </aside>
  )
}
