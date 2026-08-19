import { useClaimsStats } from '../features/claims/useClaimsQuery'
import styles from './KpiCards.module.css'

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
    </svg>
  )
}

function MonitorIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21 2H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7v2H8v2h8v-2h-2v-2h7c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H3V4h18v12z" />
    </svg>
  )
}

function TrendArrow({ up }: { up: boolean }) {
  return <span aria-hidden="true">{up ? '↑' : '↓'}</span>
}

function SkeletonCard() {
  return (
    <article className={styles.card}>
      <div className={styles.iconWrap}>
        <div className={styles.skeletonCircle} />
      </div>
      <div className={styles.content}>
        <div className={styles.skeletonLine} />
        <div className={styles.skeletonValue} />
        <div className={styles.skeletonLineShort} />
      </div>
    </article>
  )
}

export function KpiCards() {
  const { data, isLoading } = useClaimsStats()

  if (isLoading || !data) {
    return (
      <section className={styles.row} aria-label="Claims statistics loading">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </section>
    )
  }

  return (
    <section className={styles.row} aria-label="Claims statistics">
      <article className={styles.card}>
        <div className={styles.iconWrap}>
          <UsersIcon className={styles.icon} />
        </div>
        <div className={styles.content}>
          <p className={styles.label}>Total Claims</p>
          <p className={styles.value}>{data.totalClaims.toLocaleString()}</p>
          <p className={styles.trendUp}>
            <TrendArrow up={data.totalClaimsTrend > 0} />
            {Math.abs(data.totalClaimsTrend)}%{' '}
            <span className={styles.trendLabel}>this month</span>
          </p>
        </div>
      </article>

      <article className={styles.card}>
        <div className={styles.iconWrapMembers}>
          <UsersIcon className={styles.iconMembers} />
        </div>
        <div className={styles.content}>
          <p className={styles.label}>Open Claims</p>
          <p className={styles.value}>{data.openClaims.toLocaleString()}</p>
          <p className={styles.trendDown}>
            <TrendArrow up={data.openClaimsTrend > 0} />
            {Math.abs(data.openClaimsTrend)}%{' '}
            <span className={styles.trendLabel}>this month</span>
          </p>
        </div>
      </article>

      <article className={styles.card}>
        <div className={styles.iconWrapActive}>
          <MonitorIcon className={styles.iconActive} />
        </div>
        <div className={styles.content}>
          <p className={styles.label}>In Review Now</p>
          <p className={styles.value}>{data.inReviewNow.toLocaleString()}</p>
          <div className={styles.avatars} aria-hidden="true">
            <span className={styles.avatar1}>A</span>
            <span className={styles.avatar2}>B</span>
            <span className={styles.avatar3}>C</span>
            <span className={styles.avatar4}>D</span>
            <span className={styles.avatar5}>E</span>
          </div>
        </div>
      </article>
    </section>
  )
}
