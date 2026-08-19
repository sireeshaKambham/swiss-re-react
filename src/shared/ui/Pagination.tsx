import styles from './Pagination.module.css'

type PaginationProps = {
  page: number
  pageSize: number
  total: number
  onPageChange?: (page: number) => void
}

function buildPageItems(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const items: (number | 'ellipsis')[] = [1]

  if (current > 3) {
    items.push('ellipsis')
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(totalPages - 1, current + 1)

  for (let i = start; i <= end; i += 1) {
    items.push(i)
  }

  if (current < totalPages - 2) {
    items.push('ellipsis')
  }

  items.push(totalPages)
  return items
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const items = buildPageItems(page, totalPages)

  return (
    <div className={styles.footer}>
      <p className={styles.info}>
        Showing data <strong>{from}</strong> to <strong>{to}</strong> of{' '}
        <strong>{total.toLocaleString()}</strong> entries
      </p>
      <nav className={styles.controls} aria-label="Pagination">
        <button
          type="button"
          className={styles.navBtn}
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
          aria-label="Previous page"
        >
          ‹
        </button>
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} className={styles.ellipsis}>
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={item === page ? styles.pageBtnActive : styles.pageBtn}
              onClick={() => onPageChange?.(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className={styles.navBtn}
          disabled={page >= totalPages}
          onClick={() => onPageChange?.(page + 1)}
          aria-label="Next page"
        >
          ›
        </button>
      </nav>
    </div>
  )
}
