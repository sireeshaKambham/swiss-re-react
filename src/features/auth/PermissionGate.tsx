import type { ReactNode } from 'react'
import { usePermission } from './usePermission'
import type { Permission } from './permissions'

type PermissionGateProps = {
  permission: Permission
  children: ReactNode
  fallback?: ReactNode
  mode?: 'hide' | 'disable'
}

export function PermissionGate({
  permission,
  children,
  fallback = null,
  mode = 'hide',
}: PermissionGateProps) {
  const allowed = usePermission(permission)

  if (!allowed) {
    return mode === 'hide' ? fallback : (
      <span aria-disabled="true" style={{ opacity: 0.45, pointerEvents: 'none' }}>
        {children}
      </span>
    )
  }

  return children
}
