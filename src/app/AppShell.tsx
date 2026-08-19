import type { ReactNode } from 'react'
import { useAuth } from '../features/auth/AuthProvider'
import { Sidebar } from '../layout/Sidebar'
import { PageHeader } from '../layout/PageHeader'
import styles from './AppShell.module.css'

type AppShellProps = {
  children: ReactNode
  showHeader?: boolean
  kpiSlot?: ReactNode
}

export function AppShell({
  children,
  showHeader = true,
  kpiSlot,
}: AppShellProps) {
  const { user, roleLabel } = useAuth()

  return (
    <div className={styles.shell}>
      <Sidebar userName={user.name} userRole={roleLabel} activeRole={user.role} />
      <div className={styles.main}>
        {showHeader && <PageHeader userName={user.name} />}
        {kpiSlot}
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  )
}
