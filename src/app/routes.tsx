import { Navigate, Route, Routes } from 'react-router-dom'
import { ClaimsListPage } from '../features/claims/ClaimsListPage'
import { DocumentWorkspacePage } from '../features/documents/DocumentWorkspacePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/claims" replace />} />
      <Route path="/claims" element={<ClaimsListPage />} />
      <Route path="/claims/:claimId/workspace" element={<DocumentWorkspacePage />} />
    </Routes>
  )
}
