import { useAuth } from './AuthProvider'
import type { Permission } from './permissions'

export function usePermission(permission: Permission): boolean {
  const { can } = useAuth()
  return can(permission)
}
