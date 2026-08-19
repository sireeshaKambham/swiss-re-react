import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CLAIMS_PAGE_SIZE } from './claims.types'
import type { ClaimStatus } from '../../shared/ui/StatusBadge'

export type SortOption = 'newest' | 'oldest' | 'status'

function sortOptionToParams(sort: SortOption) {
  if (sort === 'oldest') {
    return { sortBy: 'createdAt' as const, sortDir: 'asc' as const }
  }
  if (sort === 'status') {
    return { sortBy: 'status' as const, sortDir: 'asc' as const }
  }
  return { sortBy: 'createdAt' as const, sortDir: 'desc' as const }
}

function paramsToSortOption(sortBy: string, sortDir: string): SortOption {
  if (sortBy === 'status') return 'status'
  if (sortBy === 'createdAt' && sortDir === 'asc') return 'oldest'
  return 'newest'
}

export function useClaimsUrlParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Number(searchParams.get('page') || '1')
  const search = searchParams.get('search') || ''
  const status = (searchParams.get('status') || '') as ClaimStatus | ''
  const sort = paramsToSortOption(
    searchParams.get('sortBy') || 'createdAt',
    searchParams.get('sortDir') || 'desc',
  )
  const { sortBy, sortDir } = sortOptionToParams(sort)

  const listParams = useMemo(
    () => ({
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: CLAIMS_PAGE_SIZE,
      sortBy,
      sortDir,
      search: search || undefined,
      status,
    }),
    [page, sortBy, sortDir, search, status],
  )

  const updateParams = useCallback(
    (updates: Record<string, string | number | undefined>) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current)
        Object.entries(updates).forEach(([key, value]) => {
          if (value === undefined || value === '') {
            next.delete(key)
          } else {
            next.set(key, String(value))
          }
        })
        return next
      })
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (nextPage: number) => updateParams({ page: nextPage }),
    [updateParams],
  )

  const setSearch = useCallback(
    (value: string) => updateParams({ search: value, page: 1 }),
    [updateParams],
  )

  const setSort = useCallback(
    (value: SortOption) => {
      const next = sortOptionToParams(value)
      updateParams({ sortBy: next.sortBy, sortDir: next.sortDir, page: 1 })
    },
    [updateParams],
  )

  const returnTo = useMemo(() => {
    const qs = searchParams.toString()
    return qs ? `/claims?${qs}` : '/claims'
  }, [searchParams])

  return {
    listParams,
    page: listParams.page,
    search,
    sort,
    setPage,
    setSearch,
    setSort,
    returnTo,
  }
}
