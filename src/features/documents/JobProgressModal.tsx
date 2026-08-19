import { useEffect } from 'react'
import type { JobResponse } from './documents.types'
import styles from './JobProgressModal.module.css'

type JobProgressModalProps = {
  job?: JobResponse
  title: string
  onCancel: () => void
  onClose: () => void
  onRetry?: () => void
}

export function JobProgressModal({
  job,
  title,
  onCancel,
  onClose,
  onRetry,
}: JobProgressModalProps) {
  useEffect(() => {
    if (job?.status === 'completed') {
      const timer = window.setTimeout(onClose, 1200)
      return () => window.clearTimeout(timer)
    }
  }, [job?.status, onClose])

  if (!job) return null

  const isActive = job.status === 'pending' || job.status === 'running'
  const isFailed = job.status === 'failed'
  const isCancelled = job.status === 'cancelled'
  const isComplete = job.status === 'completed'

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="job-modal-title">
      <div className={styles.modal}>
        <h2 id="job-modal-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.subtitle}>
          {isActive && 'Processing document on server…'}
          {isComplete && (job.result?.message ?? 'Job completed successfully')}
          {isFailed && 'The operation failed. You can retry or close this dialog.'}
          {isCancelled && 'Operation cancelled.'}
        </p>

        {isFailed && job.error && <p className={styles.error}>{job.error}</p>}
        {isComplete && <p className={styles.success}>{job.result?.message}</p>}

        {(isActive || isComplete) && (
          <>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${job.progress}%` }} />
            </div>
            <div className={styles.progressLabel}>
              <span>{job.status}</span>
              <span>{job.progress}%</span>
            </div>
          </>
        )}

        <div className={styles.actions}>
          {isActive && (
            <button type="button" className={styles.btn} onClick={onCancel}>
              Cancel
            </button>
          )}
          {isFailed && onRetry && (
            <button type="button" className={styles.btnPrimary} onClick={onRetry}>
              Retry
            </button>
          )}
          {!isActive && (
            <button type="button" className={styles.btnPrimary} onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
