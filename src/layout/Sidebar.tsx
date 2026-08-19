import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../features/auth/AuthProvider'
import type { Role } from '../features/auth/permissions'
import { ROLE_LABELS } from '../features/auth/permissions'
import styles from './Sidebar.module.css'

const ROLES: Role[] = ['viewer', 'adjuster', 'admin']

type NavItem = {
  id: string
  label: string
  icon: ReactNode
  active?: boolean
  hasChevron?: boolean
}

function DashboardIcon() {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
    </svg>
  )
}

function ProductIcon() {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z" />
    </svg>
  )
}

function ClaimsIcon() {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
    </svg>
  )
}

function IncomeIcon() {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" />
    </svg>
  )
}

function PromoteIcon() {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  )
}

function HelpIcon() {
  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
    </svg>
  )
}

function LogoIcon() {
  return (
    <svg className={styles.logoIcon} viewBox="0 0 37 37" fill="none" aria-hidden="true">
      <path
        d="M18.5 2L4 10v12l14.5 8 14.5-8V10L18.5 2z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <circle cx="18.5" cy="18.5" r="5" fill="currentColor" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg className={styles.navChevron} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
    </svg>
  )
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { id: 'product', label: 'Product', icon: <ProductIcon />, hasChevron: true },
  { id: 'claims', label: 'Claims', icon: <ClaimsIcon />, active: true, hasChevron: true },
  { id: 'income', label: 'Income', icon: <IncomeIcon />, hasChevron: true },
  { id: 'promote', label: 'Promote', icon: <PromoteIcon />, hasChevron: true },
  { id: 'help', label: 'Help', icon: <HelpIcon />, hasChevron: true },
]

type SidebarProps = {
  userName?: string
  userRole?: string
  onRoleChange?: (role: Role) => void
  activeRole?: Role
}

export function Sidebar({
  userName: userNameProp,
  userRole: userRoleProp,
  onRoleChange,
  activeRole,
}: SidebarProps) {
  const auth = useAuth()
  const userName = userNameProp ?? auth.user.name
  const userRole = userRoleProp ?? auth.roleLabel
  const role = activeRole ?? auth.user.role
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <LogoIcon />
        <div className={styles.logoText}>
          <span className={styles.logoTitle}>Dashboard</span>
          <span className={styles.logoVersion}>v.01</span>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href="#"
            className={item.active ? styles.navItemActive : styles.navItem}
            aria-current={item.active ? 'page' : undefined}
            onClick={(e) => e.preventDefault()}
          >
            {item.icon}
            <span className={styles.navLabel}>{item.label}</span>
            {item.hasChevron && <ChevronRight />}
          </a>
        ))}
      </nav>

      <div className={styles.bottom}>
        <div className={styles.profileWrap} ref={menuRef}>
          <button
            type="button"
            className={styles.profileButton}
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
          >
            <div className={styles.avatar} aria-hidden="true">
              {userName.charAt(0)}
            </div>
            <div className={styles.profileInfo}>
              <div className={styles.profileName}>{userName}</div>
              <div className={styles.profileRole}>{userRole}</div>
            </div>
            <svg className={styles.profileChevron} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 10l5 5 5-5z" />
            </svg>
          </button>
          {menuOpen && (
            <div className={styles.roleMenu} role="listbox" aria-label="Switch role">
              {ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={role === item}
                  className={role === item ? styles.roleOptionActive : styles.roleOption}
                  onClick={() => {
                    onRoleChange?.(item)
                    auth.setRole(item)
                    setMenuOpen(false)
                  }}
                >
                  {ROLE_LABELS[item]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
