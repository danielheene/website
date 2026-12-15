import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { get, set } from '@/lib/RedisHandler'

import type { PixabayApiResponse, PixabayEndpoint } from './types'

const ENDPOINT_URLS: Record<PixabayEndpoint, string> = {
  images: 'https://pixabay.com/api/',
  videos: 'https://pixabay.com/api/videos/',
}

/** Pixabay's API terms require caching every request for 24 hours. */
export const PIXABAY_CACHE_TTL_SECONDS = 24 * 60 * 60

/** Pixabay rejects longer search terms. */
export const PIXABAY_MAX_QUERY_LENGTH = 100

const CACHE_PREFIX = 'pixabay:'

/** Sorted, so the same request always hits the same entry; the key stays out of it. */
const cacheKeyFor = (endpoint: PixabayEndpoint, params: Record<string, string>): string =>
  `${CACHE_PREFIX}${endpoint}:${new URLSearchParams(Object.entries(params).sort(([a], [b]) => a.localeCompare(b))).toString()}`

const readCache = async <THit>(key: string): Promise<PixabayApiResponse<THit> | null> => {
  try {
    return await get<PixabayApiResponse<THit>>(key)
  } catch (error) {
    console.error(`Pixabay cache read failed: ${extractErrorMessage(error)}`)

    return null
  }
}

const writeCache = async <THit>(key: string, value: PixabayApiResponse<THit>): Promise<void> => {
  try {
    await set(key, value, PIXABAY_CACHE_TTL_SECONDS)
  } catch (error) {
    console.error(`Pixabay cache write failed: ${extractErrorMessage(error)}`)
  }
}

/** Pixabay answers errors with a status code and a plain-text body. */
const errorMessageFor = async (response: Response): Promise<string> => {
  if (response.status === 429) {
    const reset = response.headers.get('X-RateLimit-Reset')

    return reset
      ? `Pixabay's rate limit is reached. Try again in ${reset} seconds.`
      : "Pixabay's rate limit is reached. Try again in a minute."
  }

  const text = (await response.text().catch(() => '')).trim()

  return text
    ? `Pixabay request failed (${response.status}): ${text}`
    : `Pixabay request failed (${response.status}).`
}

/**
 * Requests one Pixabay API endpoint, answering a request made in the last 24 hours from Redis
 * instead, as the API terms require. Throws when `PIXABAY_API_KEY` is unset.
 */
export const requestPixabay = async <THit>(
  endpoint: PixabayEndpoint,
  params: Record<string, string>,
): Promise<PixabayApiResponse<THit>> => {
  const apiKey = process.env.PIXABAY_API_KEY

  if (!apiKey) {
    throw new Error('PIXABAY_API_KEY is not configured.')
  }

  const cacheKey = cacheKeyFor(endpoint, params)
  const cached = await readCache<THit>(cacheKey)

  if (cached) return cached

  const url = new URL(ENDPOINT_URLS[endpoint])
  url.search = new URLSearchParams({ ...params, key: apiKey }).toString()

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(await errorMessageFor(response))
  }

  // SAFETY: a successful response of either endpoint is the documented `{ total, totalHits, hits }`
  const body = (await response.json()) as PixabayApiResponse<THit>
  await writeCache(cacheKey, body)

  return body
}

/** Looks one hit up by id (through the same cache), throwing when Pixabay has none. */
export const fetchPixabayHit = async <THit>(
  endpoint: PixabayEndpoint,
  id: string,
): Promise<THit> => {
  if (!/^\d+$/.test(id)) {
    throw new Error(`Invalid Pixabay id "${id}".`)
  }

  const { hits } = await requestPixabay<THit>(endpoint, { id })
  const [hit] = hits

  if (!hit) {
    throw new Error(`Pixabay has no ${endpoint === 'images' ? 'image' : 'video'} ${id}.`)
  }

  return hit
}

/** Downloads a file Pixabay serves, so the imported copy lives on our own storage. */
export const downloadPixabayFile = async (
  url: string,
  fallbackMimetype: string,
): Promise<{ data: Buffer; mimetype: string }> => {
  const { hostname, protocol } = new URL(url)

  // only Pixabay's own hosts: the URL comes from an API response
  if (protocol !== 'https:' || !(hostname === 'pixabay.com' || hostname.endsWith('.pixabay.com'))) {
    throw new Error(`Refusing to download a Pixabay file from ${hostname}.`)
  }

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Failed to download the Pixabay file (${response.status}).`)
  }

  const data = Buffer.from(await response.arrayBuffer())
  const mimetype = response.headers.get('content-type')?.split(';')[0]?.trim() || fallbackMimetype

  return { data, mimetype }
}
