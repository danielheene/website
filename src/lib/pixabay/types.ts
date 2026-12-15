/** A Pixabay search hit trimmed to what the admin search drawer shows. */
export interface PixabaySearchResult {
  id: string
  thumbUrl: string
  description: string
  userName: string
  /** Seconds; videos only. */
  duration?: number
}

export interface PixabaySearchResponse {
  results: PixabaySearchResult[]
  total: number
  totalPages: number
}

export interface PixabayImportResult {
  id: string
  url: string | null
}

/**
 * The fields of a hit that both `GET /api/` and `GET /api/videos/` return. Only the fields this
 * app reads are declared; Pixabay adds keys without notice.
 */
interface PixabayApiHitBase {
  id: number
  pageURL: string
  tags: string
  user_id: number
  user: string
}

/**
 * A hit of `GET /api/`. `fullHDURL` and `imageURL` are only returned to accounts approved for full
 * API access.
 */
export interface PixabayApiImage extends PixabayApiHitBase {
  /** Valid for 24 hours; `_640` in it can be swapped for `_180`, `_340` or `_960`. */
  webformatURL: string
  largeImageURL: string
  fullHDURL?: string
  imageURL?: string
}

export interface PixabayApiVideoRendition {
  url: string
  width: number
  height: number
  size: number
  thumbnail: string
}

/** A hit of `GET /api/videos/`. `large` (4K) has an empty `url` when missing. */
export interface PixabayApiVideo extends PixabayApiHitBase {
  duration: number
  videos: Record<'large' | 'medium' | 'small' | 'tiny', PixabayApiVideoRendition>
}

export interface PixabayApiResponse<THit> {
  total: number
  /** The hits a query can page through: capped at 500 by Pixabay. */
  totalHits: number
  hits: THit[]
}

export type PixabayEndpoint = 'images' | 'videos'
