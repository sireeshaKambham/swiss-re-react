import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  hasPermission,
  ROLE_LABELS,
  type Permission,
  type Role,
} from './permissions'

export type AuthUser = {
  name: string
  role: Role
}

type AuthContextValue = {
  user: AuthUser
  roleLabel: string
  setRole: (role: Role) => void
  can: (permission: Permission) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

const DEFAULT_USER: AuthUser = {
  name: 'Evano',
  role: 'adjuster',
}

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser>(DEFAULT_USER)

  const setRole = useCallback((role: Role) => {
    setUser((current) => ({ ...current, role }))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      roleLabel: ROLE_LABELS[user.role],
      setRole,
      can: (permission) => hasPermission(user.role, permission),
    }),
    [user, setRole],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
