import styles from './SearchInput.module.css'

type SearchInputProps = {
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  variant?: 'header' | 'table'
  className?: string
}

function SearchIcon() {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  )
}

export function SearchInput({
  placeholder = 'Search',
  value = '',
  onChange,
  variant = 'table',
  className = '',
}: SearchInputProps) {
  return (
    <div
      className={`${styles.wrapper} ${styles[variant]} ${className}`.trim()}
    >
      <SearchIcon />
      <input
        type="search"
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        aria-label={placeholder}
      />
    </div>
  )
}
