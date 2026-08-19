import type { KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import type { Claim } from './claims.types'
import { RowActions } from './RowActions'
import styles from './ClaimsDataGrid.module.css'
import tableStyles from './ClaimsTableSection.module.css'

type ClaimsDataGridProps = {
  rows: Claim[]
  isLoading?: boolean
  isError?: boolean
  errorMessage?: string
  onRetry?: () => void
  returnTo: string
}

export function ClaimsDataGrid({
  rows,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  returnTo,
}: ClaimsDataGridProps) {
  const navigate = useNavigate()

  const openWorkspace = (row: Claim) => {
    navigate(`/claims/${row.id}/workspace?returnTo=${encodeURIComponent(returnTo)}`)
  }

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: Claim) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openWorkspace(row)
    }
  }

  if (isLoading) {
    return (
      <div className={tableStyles.tableWrap}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th scope="col">Claimant Name</th>
              <th scope="col">Channel</th>
              <th scope="col">Claim ID</th>
              <th scope="col">Assignee</th>
              <th scope="col">Region</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, index) => (
              <tr key={index} className={styles.skeletonRow}>
                {Array.from({ length: 7 }).map((__, cellIndex) => (
                  <td key={cellIndex}>
                    <div className={styles.skeletonBar} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={styles.error}>
        <p>{errorMessage || 'Failed to load claims.'}</p>
        {onRetry && (
          <button type="button" className={styles.retryBtn} onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No claims match your filters.</p>
      </div>
    )
  }

  return (
    <div className={tableStyles.tableWrap}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <th scope="col">Claimant Name</th>
            <th scope="col">Channel</th>
            <th scope="col">Claim ID</th>
            <th scope="col">Assignee</th>
            <th scope="col">Region</th>
            <th scope="col">Status</th>
            <th scope="col" className={styles.actionsHeader}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={`${styles.clickableRow} ${styles.focusableRow}`}
              tabIndex={0}
              role="link"
              aria-label={`Open document workspace for claim ${row.claimId}`}
              onClick={() => openWorkspace(row)}
              onKeyDown={(event) => handleRowKeyDown(event, row)}
            >
              <td>{row.claimantName}</td>
              <td>{row.channel}</td>
              <td>{row.claimId}</td>
              <td>{row.assignee}</td>
              <td>{row.region}</td>
              <td>
                <StatusBadge status={row.status} />
              </td>
              <td>
                <RowActions claim={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
