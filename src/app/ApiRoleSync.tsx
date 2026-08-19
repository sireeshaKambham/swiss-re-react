import { useEffect } from 'react'
import { useAuth } from '../features/auth/AuthProvider'
import { setApiRole } from '../shared/api/apiClient'

export function ApiRoleSync() {
  const { user } = useAuth()

  useEffect(() => {
    setApiRole(user.role)
  }, [user.role])

  return null
}
