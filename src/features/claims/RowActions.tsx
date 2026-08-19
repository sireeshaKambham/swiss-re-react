import type { MouseEvent } from 'react'
import { PermissionGate } from '../auth/PermissionGate'
import { useToast } from '../../shared/ui/Toast'
import { useDeleteClaim, useUpdateClaim } from './useClaimsQuery'
import type { Claim } from './claims.types'
import styles from './RowActions.module.css'

type RowActionsProps = {
  claim: Claim
  onActionClick?: (event: MouseEvent) => void
}

function EditIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  )
}

function DeleteIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  )
}

function AssignIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
  )
}

export function RowActions({ claim, onActionClick }: RowActionsProps) {
  const { showToast } = useToast()
  const updateClaim = useUpdateClaim()
  const deleteClaim = useDeleteClaim()

  const stop = (event: MouseEvent) => {
    event.stopPropagation()
    onActionClick?.(event)
  }

  const handleEdit = (event: MouseEvent) => {
    stop(event)
    const nextStatus = window.prompt(
      'Update status (open, pending, closed, rejected):',
      claim.status,
    )
    if (!nextStatus) return
    if (!['open', 'pending', 'closed', 'rejected'].includes(nextStatus)) {
      window.alert('Invalid status value')
      return
    }
    updateClaim.mutate(
      { id: claim.id, payload: { status: nextStatus as Claim['status'] } },
      {
        onSuccess: () => showToast(`Claim ${claim.claimId} status updated`, 'success'),
        onError: (err) =>
          showToast(err instanceof Error ? err.message : 'Failed to update claim', 'error'),
      },
    )
  }

  const handleAssign = (event: MouseEvent) => {
    stop(event)
    const assignee = window.prompt('Assign to (email):', claim.assignee)
    if (!assignee) return
    updateClaim.mutate(
      { id: claim.id, payload: { assignee } },
      {
        onSuccess: () => showToast(`Claim ${claim.claimId} assigned to ${assignee}`, 'success'),
        onError: (err) =>
          showToast(err instanceof Error ? err.message : 'Failed to assign claim', 'error'),
      },
    )
  }

  const handleDelete = (event: MouseEvent) => {
    stop(event)
    if (window.confirm(`Delete claim ${claim.claimId}?`)) {
      deleteClaim.mutate(claim.id, {
        onSuccess: () => showToast(`Claim ${claim.claimId} deleted`, 'success'),
        onError: (err) =>
          showToast(err instanceof Error ? err.message : 'Failed to delete claim', 'error'),
      })
    }
  }

  return (
    <div className={styles.actions}>
      <PermissionGate permission="claims:edit" mode="disable">
        <button
          type="button"
          className={styles.actionBtn}
          onClick={handleEdit}
          aria-label={`Edit ${claim.claimId}`}
          disabled={updateClaim.isPending}
        >
          <EditIcon />
        </button>
      </PermissionGate>

      <PermissionGate permission="claims:assign" mode="disable">
        <button
          type="button"
          className={styles.actionBtn}
          onClick={handleAssign}
          aria-label={`Assign ${claim.claimId}`}
          disabled={updateClaim.isPending}
        >
          <AssignIcon />
        </button>
      </PermissionGate>

      <PermissionGate permission="claims:delete" mode="disable">
        <button
          type="button"
          className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
          onClick={handleDelete}
          aria-label={`Delete ${claim.claimId}`}
          disabled={deleteClaim.isPending}
        >
          <DeleteIcon />
        </button>
      </PermissionGate>
    </div>
  )
}
