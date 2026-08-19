import { AppShell } from '../../app/AppShell'
import { KpiCards } from '../../layout/KpiCards'
import { ClaimsTableSection } from './ClaimsTableSection'

export function ClaimsListPage() {
  return (
    <AppShell kpiSlot={<KpiCards />}>
      <ClaimsTableSection />
    </AppShell>
  )
}
