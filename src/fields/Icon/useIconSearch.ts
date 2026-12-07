'use client'

import { useEffect, useState } from 'react'

import { ICONIFY_API } from '@/components/Icon'

/** Shortest query worth sending to the API; below this, results are noise. */
export const MIN_QUERY_LENGTH = 2

/** Debounce applied to keystrokes before a search is issued, in ms. */
const SEARCH_DEBOUNCE_MS = 250

export interface UseIconSearchOptions {
  query: string
  /** Restrict results to a single Iconify collection, e.g. `simple-icons`. */
  prefix?: string
  limit?: number
  /** Skip searching entirely (e.g. while a popover is closed). */
  enabled?: boolean
}

export interface UseIconSearchResult {
  icons: string[]
  loading: boolean
  error: string | null
}

/**
 * Debounced Iconify search. Results are icon names in `prefix:name` form,
 * ready to pass to `<Icon name={…} />`.
 */
export const useIconSearch = ({
  query,
  prefix,
  limit = 96,
  enabled = true,
}: UseIconSearchOptions): UseIconSearchResult => {
  // the last finished search, keyed by what it searched for
  const [result, setResult] = useState<{ key: string; icons: string[]; error: string | null }>()

  const trimmed = query.trim()

  const searchKey =
    enabled && trimmed.length >= MIN_QUERY_LENGTH ? `${trimmed}|${prefix ?? ''}|${limit}` : null

  const isCurrent = !!searchKey && result?.key === searchKey
  // a running search keeps the previous results on screen
  const icons = searchKey ? (result?.icons ?? []) : []
  const loading = !!searchKey && !isCurrent
  const error = isCurrent ? result.error : null

  useEffect(() => {
    if (!searchKey) return

    const controller = new AbortController()

    const timer = setTimeout(async () => {
      const params = new URLSearchParams({
        query: trimmed,
        limit: String(limit),
      })

      if (prefix) params.set('prefix', prefix)

      try {
        const response = await fetch(`${ICONIFY_API}/search?${params.toString()}`, {
          signal: controller.signal,
        })

        if (!response.ok) throw new Error(`Icon search failed (HTTP ${response.status})`)

        // SAFETY: Iconify's search API answers with an icons array; it is read as optional
        const data = (await response.json()) as {
          icons?: string[]
        }

        setResult({
          key: searchKey,
          icons: Array.isArray(data.icons) ? data.icons : [],
          error: null,
        })
      } catch (caught) {
        // an aborted request was superseded by a newer one — the state it would
        // have written is already stale, so leave it to the request that won
        if (controller.signal.aborted) return

        setResult({
          key: searchKey,
          icons: [],
          error: caught instanceof Error ? caught.message : 'Icon search failed',
        })
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [searchKey, trimmed, prefix, limit])

  return {
    icons,
    loading,
    error,
  }
}
