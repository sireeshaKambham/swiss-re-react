import styles from './StatusBadge.module.css'

export type ClaimStatus = 'open' | 'pending' | 'closed' | 'rejected'

const LABELS: Record<ClaimStatus, string> = {
  open: 'Open',
  pending: 'Pending',
  closed: 'Closed',
  rejected: 'Rejected',
}

type StatusBadgeProps = {
  status: ClaimStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={styles[status]} role="status" aria-label={`Status: ${LABELS[status]}`}>
      {LABELS[status]}
    </span>
  )
}
