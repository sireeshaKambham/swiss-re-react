import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue'
import { ErrorBoundary } from '../../shared/ui/ErrorBoundary'
import { SearchInput } from '../../shared/ui/SearchInput'
import { Pagination } from '../../shared/ui/Pagination'
import { ClaimsDataGrid } from './ClaimsDataGrid'
import { useClaimsQuery } from './useClaimsQuery'
import { useClaimsUrlParams, type SortOption } from './useClaimsUrlParams'
import styles from './ClaimsTableSection.module.css'

export function ClaimsTableSection() {
  const { listParams, page, search, sort, setPage, setSearch, setSort, returnTo } =
    useClaimsUrlParams()
  const debouncedSearch = useDebouncedValue(search, 300)

  const queryParams = { ...listParams, search: debouncedSearch || undefined }
  const { data, isLoading, isFetching, isError, error, refetch } = useClaimsQuery(queryParams)

  return (
    <section
      className={styles.section}
      aria-label="All claims"
      aria-busy={isLoading || isFetching}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h2 className={styles.title}>All Claims</h2>
          <p className={styles.subtitle}>Active Queue</p>
        </div>
        <div className={styles.controls}>
          <SearchInput
            variant="table"
            placeholder="Search"
            value={search}
            onChange={setSearch}
          />
          <div className={styles.sortWrap}>
            <select
              className={styles.sortSelect}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort claims"
            >
              <option value="newest">Sort by : Newest</option>
              <option value="oldest">Sort by : Oldest</option>
              <option value="status">Sort by : Status</option>
            </select>
            <svg className={styles.sortChevron} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 10l5 5 5-5z" />
            </svg>
          </div>
        </div>
      </div>

      <ErrorBoundary title="Claims grid unavailable">
        <ClaimsDataGrid
          rows={data?.data ?? []}
          isLoading={isLoading || (isFetching && !data)}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          onRetry={() => refetch()}
          returnTo={returnTo}
        />
      </ErrorBoundary>

      {data && (
        <Pagination
          page={page}
          pageSize={data.pageSize}
          total={data.total}
          onPageChange={setPage}
        />
      )}
    </section>
  )
}
