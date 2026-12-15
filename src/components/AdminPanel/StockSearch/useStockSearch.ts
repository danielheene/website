'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { extractErrorMessage } from '@/lib/extractErrorMessage'

export interface StockSearchPage<TResult> {
  results: TResult[]
  totalPages: number
}

/**
 * The state of a stock media search box: debounced search as the query changes, "load more"
 * pages, and whether the service is configured. `search` and `isConfigured` must keep their
 * identity across renders (module-level functions), or every render searches again.
 */
export const useStockSearch = <TResult>(
  search: (args: { query: string; page: number }) => Promise<StockSearchPage<TResult>>,
  isConfigured: () => Promise<boolean>,
) => {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [searchResults, setResults] = useState<TResult[]>([])
  const [searchTotalPages, setTotalPages] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [configured, setConfigured] = useState<boolean | null>(null)

  const trimmed = query.trim()
  // an empty query shows nothing, whatever the last search returned
  const results = trimmed ? searchResults : []
  const totalPages = trimmed ? searchTotalPages : 0

  const searchSeq = useRef(0)

  const runSearch = useCallback(
    async (nextQuery: string, nextPage: number) => {
      const seq = ++searchSeq.current
      setIsSearching(true)
      setError(null)

      try {
        const response = await search({
          query: nextQuery,
          page: nextPage,
        })

        if (seq !== searchSeq.current) return

        setResults((previous) =>
          nextPage === 1 ? response.results : [...previous, ...response.results],
        )
        setTotalPages(response.totalPages)
        setPage(nextPage)
      } catch (searchError) {
        if (seq !== searchSeq.current) return
        setError(extractErrorMessage(searchError))
      } finally {
        if (seq === searchSeq.current) setIsSearching(false)
      }
    },
    [search],
  )

  useEffect(() => {
    void isConfigured().then(setConfigured)
  }, [isConfigured])

  useEffect(() => {
    if (!trimmed) return

    const timeout = setTimeout(() => {
      void runSearch(trimmed, 1)
    }, 400)

    return () => {
      clearTimeout(timeout)
    }
  }, [trimmed, runSearch])

  const loadMore = useCallback(() => {
    void runSearch(trimmed, page + 1)
  }, [page, trimmed, runSearch])

  // back to an empty search; a search still in flight is dropped by the sequence check
  const reset = useCallback(() => {
    searchSeq.current++
    setQuery('')
    setPage(1)
    setResults([])
    setTotalPages(0)
    setIsSearching(false)
    setError(null)
  }, [])

  return {
    query,
    setQuery,
    trimmed,
    results,
    hasMore: results.length > 0 && page < totalPages,
    isSearching,
    error,
    isConfigured: configured,
    loadMore,
    reset,
  }
}

export type StockSearchState<TResult> = ReturnType<typeof useStockSearch<TResult>>
