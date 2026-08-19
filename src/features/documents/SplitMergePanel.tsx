import { useState } from 'react'
import type { DocumentSummary } from './documents.types'
import styles from './SplitMergePanel.module.css'

type SplitMergePanelProps = {
  currentDocument: DocumentSummary
  allDocuments: DocumentSummary[]
  onClose: () => void
  onSplit: (startPage: number, endPage: number) => void
  onMerge: (documentIds: string[]) => void
}

export function SplitMergePanel({
  currentDocument,
  allDocuments,
  onClose,
  onSplit,
  onMerge,
}: SplitMergePanelProps) {
  const [mode, setMode] = useState<'split' | 'merge'>('split')
  const [startPage, setStartPage] = useState(1)
  const [endPage, setEndPage] = useState(Math.min(5, currentDocument.pageCount))
  const [selectedIds, setSelectedIds] = useState<string[]>([currentDocument.id])

  const mergeCandidates = allDocuments.filter((doc) => doc.id !== currentDocument.id)

  const toggleMergeId = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.panel}>
        <h2 className={styles.title}>Document operations</h2>

        <div className={styles.tabs}>
          <button
            type="button"
            className={mode === 'split' ? styles.tabActive : styles.tab}
            onClick={() => setMode('split')}
          >
            Split
          </button>
          <button
            type="button"
            className={mode === 'merge' ? styles.tabActive : styles.tab}
            onClick={() => setMode('merge')}
          >
            Merge
          </button>
        </div>

        {mode === 'split' ? (
          <>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="split-start">
                Start page
              </label>
              <input
                id="split-start"
                className={styles.input}
                type="number"
                min={1}
                max={currentDocument.pageCount}
                value={startPage}
                onChange={(e) => setStartPage(Number(e.target.value))}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="split-end">
                End page
              </label>
              <input
                id="split-end"
                className={styles.input}
                type="number"
                min={1}
                max={currentDocument.pageCount}
                value={endPage}
                onChange={(e) => setEndPage(Number(e.target.value))}
              />
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.btn} onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => onSplit(startPage, endPage)}
              >
                Split document
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.checkboxList}>
              <label className={styles.checkboxItem}>
                <input type="checkbox" checked readOnly />
                {currentDocument.name} (current)
              </label>
              {mergeCandidates.map((doc) => (
                <label key={doc.id} className={styles.checkboxItem}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(doc.id)}
                    onChange={() => toggleMergeId(doc.id)}
                  />
                  {doc.name}
                </label>
              ))}
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.btn} onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => onMerge(selectedIds)}
                disabled={selectedIds.length < 2}
              >
                Merge selected
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
