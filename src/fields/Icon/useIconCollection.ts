'use client'

import { useEffect, useState } from 'react'

import { ICONIFY_API } from '@/components/Icon/api'

import {
  type CollectionResponse,
  EMPTY_COLLECTION,
  type IconCategory,
  type IconCollection,
  parseCollection,
} from './collection'

export interface UseIconCollectionOptions {
  /** Iconify collection prefix, e.g. `simple-icons`. */
  prefix?: string
  /** Skip fetching (e.g. while another tab is active). */
  enabled?: boolean
}

export interface UseIconCollectionResult {
  /** Every icon in the collection, fully-qualified (`prefix:name`). */
  icons: string[]
  /**
   * Categories the set declares, empty for flat sets.
   *
   * Sets differ: `material-symbols` files all 15,463 icons across 17 categories
   * with nothing uncategorized, `mdi` splits 7,447 over 61 categories plus
   * 2,059 loose, and `carbon`/`simple-icons`/`radix-icons`/`fad` declare none at
   * all. The picker shows the filter only when this is non-empty.
   */
  categories: IconCategory[]
  loading: boolean
  error: string | null
}

/**
 * One collection's names, held for the page's lifetime: spares a round trip when switching back to
 * a tab already opened in this session, and keeps the grid from flashing empty while a search runs.
 */
const cache = new Map<string, IconCollection>()

export const useIconCollection = ({
  prefix,
  enabled = true,
}: UseIconCollectionOptions): UseIconCollectionResult => {
  // the last finished fetch; successful ones also land in the module cache
  const [result, setResult] = useState<{ prefix: string; error: string | null }>()

  // Served even while disabled: the picker disables this hook during a search, and dropping the
  // names would make the "showing N of M" count and the browse grid flash empty on every keystroke.
  const cached = prefix ? cache.get(prefix) : undefined
  const isSettled = !!prefix && result?.prefix === prefix

  const collection = cached ?? EMPTY_COLLECTION
  const loading = !!prefix && !cached && enabled && !isSettled
  const error = !cached && isSettled ? result.error : null

  useEffect(() => {
    if (!prefix || cache.has(prefix) || !enabled) return

    const controller = new AbortController()

    const load = async () => {
      try {
        const response = await fetch(
          `${ICONIFY_API}/collection?prefix=${encodeURIComponent(prefix)}`,
          {
            signal: controller.signal,
          },
        )

        if (!response.ok) throw new Error(`Icon collection failed (HTTP ${response.status})`)

        // SAFETY: the Iconify API's documented `/collection` response
        const resolved = parseCollection(prefix, (await response.json()) as CollectionResponse)

        cache.set(prefix, resolved)
        setResult({ prefix, error: null })
      } catch (caught) {
        if (controller.signal.aborted) return

        setResult({
          prefix,
          error: caught instanceof Error ? caught.message : 'Icon collection failed',
        })
      }
    }

    void load()

    return () => controller.abort()
  }, [prefix, enabled])

  return {
    icons: collection.icons,
    categories: collection.categories,
    loading,
    error,
  }
}
