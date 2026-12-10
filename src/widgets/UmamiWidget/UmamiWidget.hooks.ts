import { useEffect, useState } from 'react'

import type { Interval } from '@/lib/date'

interface UseSectionDataResult<T> {
  data: T | null
  isLoading: boolean
}

/**
 * Fetches a single widget section's data whenever `selectedInterval`
 * changes, tracking its own `data`/`isLoading` state so each section
 * (stats/events/paths/pageViews) can be wired up with one call instead of a
 * duplicated fetch effect.
 *
 * Guards against stale responses: if `selectedInterval` changes again before
 * a previous `fetchFn` call resolves, that call's result is ignored instead
 * of overwriting newer data.
 */
export function useSectionData<T>(
  selectedInterval: Interval | null,
  fetchFn: (interval: Interval) => Promise<T | null>,
): UseSectionDataResult<T> {
  // the last finished request, with what it was made for
  const [result, setResult] = useState<{
    interval: Interval
    fetchFn: (interval: Interval) => Promise<T | null>
    data: T | null
  }>()

  // a running request keeps the previous data on screen
  const data = result?.data ?? null

  const isLoading =
    !!selectedInterval && (result?.interval !== selectedInterval || result.fetchFn !== fetchFn)

  useEffect(() => {
    if (!selectedInterval) return

    let isCancelled = false

    void fetchFn(selectedInterval).then(
      (next) => {
        if (!isCancelled) setResult({ interval: selectedInterval, fetchFn, data: next })
      },
      () => {
        // a failed request keeps the previous data, as before
        if (!isCancelled) {
          setResult((previous) => ({
            interval: selectedInterval,
            fetchFn,
            data: previous?.data ?? null,
          }))
        }
      },
    )

    return () => {
      isCancelled = true
    }
  }, [selectedInterval, fetchFn])

  return {
    data,
    isLoading,
  }
}
