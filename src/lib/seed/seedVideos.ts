import type { Payload } from 'payload'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { buildPixabayAttribution } from '@/lib/pixabay/buildAttribution'
import { downloadPixabayFile, requestPixabay } from '@/lib/pixabay/client'
import type { PixabayApiVideo } from '@/lib/pixabay/types'
import { createRandom, pick } from '@/lib/seed/lexical'
import { CollectionSlug } from '@/types/collections'

import type { SeedProgress } from './posts'

/** Every seeded video's filename starts with this; `cleanPosts` deletes them by it. */
export const SEED_VIDEO_PREFIX = 'seeded-dummy-video-'

/** Videos imported from Pixabay, named by their Pixabay id so one is never imported twice. */
const PIXABAY_VIDEO_PREFIX = `${SEED_VIDEO_PREFIX}pixabay-`

/** Past this many seeded videos, relations reuse them instead of importing more. */
export const SEED_VIDEO_LIMIT = 10

/** Longer clips are skipped: a dummy hero or embed needs no more. */
export const SEED_VIDEO_MAX_SECONDS = 30

/** A search term is picked at random per import, so the videos vary in subject. */
const SEARCH_TERMS = [
  'ocean',
  'forest',
  'city',
  'clouds',
  'abstract',
  'mountains',
  'rain',
  'traffic',
  'waterfall',
  'technology',
  'sunset',
  'snow',
] as const

const MAX_SEARCH_ATTEMPTS = 4

const SLOT_PATTERN = /seed-video-slot-\d+/g

export type SeedVideoPool = {
  /**
   * A placeholder for one video relation, synchronous so the content builders can use it;
   * `resolve` swaps each placeholder for a video id.
   */
  claim: () => string
  resolve: <TData>(data: TData) => Promise<TData>
}

/**
 * Picks a random Pixabay video of at most `SEED_VIDEO_MAX_SECONDS` that is not seeded yet, trying
 * other search terms when a page has none. Searches go through the API client's 24-hour cache.
 */
const findPixabayVideo = async (
  random: () => number,
  knownIds: ReadonlySet<number>,
): Promise<PixabayApiVideo | undefined> => {
  for (let attempt = 0; attempt < MAX_SEARCH_ATTEMPTS; attempt += 1) {
    const { hits } = await requestPixabay<PixabayApiVideo>('videos', {
      q: pick(random, SEARCH_TERMS),
      per_page: '50',
      safesearch: 'true',
    })

    const candidates = hits.filter(
      (hit) =>
        hit.duration <= SEED_VIDEO_MAX_SECONDS && !knownIds.has(hit.id) && hit.videos.small.url,
    )

    if (candidates.length > 0) return pick(random, candidates)
  }

  return undefined
}

/**
 * Hands out a video per seeded video relation: first the seeded videos from earlier runs not yet
 * used in this one, then fresh imports from Pixabay until `SEED_VIDEO_LIMIT` videos exist, then
 * random reuse of those. Undefined when there is no video and none can be imported (no
 * `PIXABAY_API_KEY`, Pixabay down), so the posts are seeded without video relations.
 */
export const createSeedVideoPool = async (
  payload: Payload,
  onProgress?: (progress: SeedProgress) => void,
): Promise<SeedVideoPool | undefined> => {
  const random = createRandom('seed-videos')

  const { docs } = await payload.find({
    collection: CollectionSlug.MediaVideos,
    where: {
      and: [
        { generatorFlags: { in: ['seeded-dummy'] } },
        { filename: { like: PIXABAY_VIDEO_PREFIX } },
      ],
    },
    select: { filename: true },
    limit: 0,
    pagination: false,
  })

  const all = docs.map(({ id }) => String(id))
  const unused = [...all]

  const knownPixabayIds = new Set(
    docs.flatMap(({ filename }) => {
      const id = Number(filename?.slice(PIXABAY_VIDEO_PREFIX.length).split('.')[0])

      return Number.isInteger(id) ? [id] : []
    }),
  )

  let canImport = Boolean(process.env.PIXABAY_API_KEY)

  if (!canImport) {
    payload.logger.warn('PIXABAY_API_KEY is not set: seeding reuses existing videos only')
  }

  const importVideo = async (): Promise<string | undefined> => {
    onProgress?.({
      step: `Importing Pixabay video ${all.length + 1}`,
      current: all.length + 1,
      total: SEED_VIDEO_LIMIT,
    })

    try {
      const hit = await findPixabayVideo(random, knownPixabayIds)

      if (!hit) throw new Error(`no unseeded video of ${SEED_VIDEO_MAX_SECONDS}s or less found`)

      // 720p (older videos 540p) is plenty for dummy content and keeps the downloads small
      const { data } = await downloadPixabayFile(hit.videos.small.url, 'video/mp4')

      const created = await payload.create({
        collection: CollectionSlug.MediaVideos,
        context: { skipRevalidate: true },
        data: {
          generatorFlags: ['seeded-dummy', 'pixabay-import'],
          attribution: buildPixabayAttribution({ user: hit.user, userId: hit.user_id }),
        },
        file: {
          name: `${PIXABAY_VIDEO_PREFIX}${hit.id}.mp4`,
          data,
          mimetype: 'video/mp4',
          size: data.byteLength,
        },
      })

      knownPixabayIds.add(hit.id)
      all.push(String(created.id))

      return String(created.id)
    } catch (error) {
      // one failure stops further imports, so a run without Pixabay doesn't retry per relation
      canImport = false
      payload.logger.warn(`Pixabay video import failed: ${extractErrorMessage(error)}`)

      return undefined
    }
  }

  const acquire = async (): Promise<string> => {
    const fresh = unused.shift()

    if (fresh) return fresh

    if (canImport && all.length < SEED_VIDEO_LIMIT) {
      const imported = await importVideo()

      if (imported) return imported
    }

    return pick(random, all)
  }

  // at least one video before any relation is claimed, so every placeholder resolves
  if (all.length === 0) {
    const first = canImport ? await importVideo() : undefined

    if (!first) return undefined

    unused.push(first)
  }

  let slots = 0

  return {
    claim: () => `seed-video-slot-${slots++}`,
    resolve: async <TData>(data: TData): Promise<TData> => {
      const json = JSON.stringify(data)
      const ids = new Map<string, string>()

      for (const [slot] of json.matchAll(SLOT_PATTERN)) {
        if (!ids.has(slot)) ids.set(slot, await acquire())
      }

      // SAFETY: only placeholder strings change, so the JSON keeps the shape of TData
      return JSON.parse(json.replace(SLOT_PATTERN, (slot) => ids.get(slot) ?? slot)) as TData
    },
  }
}
