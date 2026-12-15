'use server'

import { requireSession } from '@/lib/actions/requireSession'

import { PIXABAY_MAX_QUERY_LENGTH, requestPixabay } from './client'
import type {
  PixabayApiImage,
  PixabayApiResponse,
  PixabayApiVideo,
  PixabaySearchResponse,
} from './types'

const PER_PAGE = 20

const searchParams = (query: string, page: number) => ({
  q: query.trim().slice(0, PIXABAY_MAX_QUERY_LENGTH),
  page: String(page),
  per_page: String(PER_PAGE),
  safesearch: 'true',
})

/** `totalHits` is what a query can page through (Pixabay caps it at 500). */
const totalPagesFor = (response: PixabayApiResponse<unknown>): number =>
  Math.ceil(response.totalHits / PER_PAGE)

/** Pixabay's `tags` ("mountain, sunset, lake") stand in for a description. */
const describe = (tags: string): string => tags.split(',')[0]?.trim() ?? ''

/** Searches Pixabay's images. Requires `PIXABAY_API_KEY`. */
export const searchPixabayImages = async ({
  query,
  page,
}: {
  query: string
  page: number
}): Promise<PixabaySearchResponse> => {
  await requireSession()

  const response = await requestPixabay<PixabayApiImage>('images', searchParams(query, page))

  return {
    total: response.total,
    totalPages: totalPagesFor(response),
    results: response.hits.map((image) => ({
      id: String(image.id),
      // documented: `_340` serves the 340 px tall rendition of the 640 px one
      thumbUrl: image.webformatURL.replace('_640', '_340'),
      description: describe(image.tags),
      userName: image.user,
    })),
  }
}

/** Searches Pixabay's videos. Requires `PIXABAY_API_KEY`. */
export const searchPixabayVideos = async ({
  query,
  page,
}: {
  query: string
  page: number
}): Promise<PixabaySearchResponse> => {
  await requireSession()

  const response = await requestPixabay<PixabayApiVideo>('videos', searchParams(query, page))

  return {
    total: response.total,
    totalPages: totalPagesFor(response),
    results: response.hits.map((video) => ({
      id: String(video.id),
      thumbUrl: video.videos.tiny.thumbnail,
      description: describe(video.tags),
      userName: video.user,
      duration: video.duration,
    })),
  }
}
