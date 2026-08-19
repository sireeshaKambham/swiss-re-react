import { Link } from 'react-router-dom'
import type { Claim } from '../claims/claims.types'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import styles from './DocumentWorkspacePage.module.css'

type ClaimSummaryStripProps = {
  claim: Claim
  documentCount: number
}

export function ClaimSummaryStrip({ claim, documentCount }: ClaimSummaryStripProps) {
  return (
    <section className={styles.summary} aria-label="Claim summary">
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Claim ID</p>
        <p className={styles.summaryValue}>{claim.claimId}</p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Status</p>
        <p className={styles.summaryValue}>
          <StatusBadge status={claim.status} />
        </p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Channel</p>
        <p className={styles.summaryValue}>{claim.channel}</p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Assignee</p>
        <p className={styles.summaryValue}>{claim.assignee}</p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Claimant</p>
        <p className={styles.summaryValue}>{claim.claimantName}</p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Region</p>
        <p className={styles.summaryValue}>{claim.region}</p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Documents</p>
        <p className={styles.summaryValue}>{documentCount}</p>
      </div>
      <div className={styles.summaryItem}>
        <p className={styles.summaryLabel}>Created</p>
        <p className={styles.summaryValue}>
          {new Date(claim.createdAt).toLocaleDateString()}
        </p>
      </div>
    </section>
  )
}

type WorkspaceBreadcrumbProps = {
  claimIdLabel: string
  returnTo: string
}

export function WorkspaceBreadcrumb({ claimIdLabel, returnTo }: WorkspaceBreadcrumbProps) {
  return (
    <div className={styles.topBar}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to={returnTo}>Claims</Link>
        <span aria-hidden="true">›</span>
        <span className={styles.breadcrumbCurrent}>{claimIdLabel}</span>
        <span aria-hidden="true">›</span>
        <span className={styles.breadcrumbCurrent}>Documents</span>
      </nav>
      <Link to={returnTo} className={styles.backBtn}>
        ← Back to claims
      </Link>
    </div>
  )
}
