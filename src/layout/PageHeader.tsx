import { SearchInput } from '../shared/ui/SearchInput'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  userName?: string
}

export function PageHeader({ userName = 'Evano' }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.greeting}>
        Hello <span className={styles.greetingName}>{userName}</span> 👋,
      </h1>
      <div className={styles.searchWrap}>
        <SearchInput variant="header" placeholder="Search" />
      </div>
    </header>
  )
}
