import type { StockSearchItem } from '@/components/AdminPanel/StockSearch'
import type { PixabaySearchResult } from '@/lib/pixabay/types'

const formatDuration = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** A Pixabay hit as a stock search result: credited to its contributor, videos with duration. */
export const pixabayItem = (result: PixabaySearchResult): StockSearchItem => ({
  id: result.id,
  thumbUrl: result.thumbUrl,
  description: result.description,
  creditName: result.userName,
  badge: result.duration === undefined ? undefined : formatDuration(result.duration),
})
