export type Permission =
  | 'claims:read'
  | 'claims:edit'
  | 'claims:delete'
  | 'claims:assign'
  | 'documents:read'
  | 'documents:annotate'
  | 'documents:split'
  | 'documents:merge'

export type Role = 'viewer' | 'adjuster' | 'admin'

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  viewer: ['claims:read', 'documents:read'],
  adjuster: [
    'claims:read',
    'claims:edit',
    'claims:assign',
    'documents:read',
    'documents:annotate',
  ],
  admin: [
    'claims:read',
    'claims:edit',
    'claims:delete',
    'claims:assign',
    'documents:read',
    'documents:annotate',
    'documents:split',
    'documents:merge',
  ],
}

export const ROLE_LABELS: Record<Role, string> = {
  viewer: 'Viewer',
  adjuster: 'Claims Adjuster',
  admin: 'Administrator',
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission)
}
