import { useEffect, useRef, useState } from 'react'
import styles from './ThumbnailSidebar.module.css'

type ThumbnailSidebarProps = {
  documentId: string
  totalPages: number
  currentPage: number
  onSelect: (page: number) => void
  getThumbnail: (pageNum: number) => Promise<string | null>
}

function ThumbnailItem({
  pageNum,
  isActive,
  onSelect,
  getThumbnail,
}: {
  pageNum: number
  isActive: boolean
  onSelect: (page: number) => void
  getThumbnail: (pageNum: number) => Promise<string | null>
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !imageUrl && !loading) {
          setLoading(true)
          getThumbnail(pageNum)
            .then((url) => setImageUrl(url))
            .finally(() => setLoading(false))
        }
      },
      { rootMargin: '80px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [getThumbnail, imageUrl, loading, pageNum])

  return (
    <button
      ref={ref}
      type="button"
      className={isActive ? styles.thumbActive : styles.thumbBtn}
      onClick={() => onSelect(pageNum)}
      aria-label={`Page ${pageNum}`}
      aria-current={isActive ? 'page' : undefined}
    >
      <div className={styles.thumbFrame}>
        {imageUrl ? (
          <img src={imageUrl} alt="" className={styles.thumbImage} />
        ) : (
          <div className={styles.thumbPlaceholder} />
        )}
      </div>
      <span className={styles.thumbLabel}>{pageNum}</span>
    </button>
  )
}

export function ThumbnailSidebar({
  totalPages,
  currentPage,
  onSelect,
  getThumbnail,
}: ThumbnailSidebarProps) {
  const visiblePages = Math.min(totalPages, 60)

  return (
    <aside className={styles.sidebar} aria-label="Page thumbnails">
      <div className={styles.list}>
        {Array.from({ length: visiblePages }, (_, index) => {
          const pageNum = index + 1
          return (
            <ThumbnailItem
              key={pageNum}
              pageNum={pageNum}
              isActive={currentPage === pageNum}
              onSelect={onSelect}
              getThumbnail={getThumbnail}
            />
          )
        })}
        {totalPages > visiblePages && (
          <span className={styles.thumbLabel}>+{totalPages - visiblePages} more pages</span>
        )}
      </div>
    </aside>
  )
}
