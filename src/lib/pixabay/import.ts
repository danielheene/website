'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { requireSession } from '@/lib/actions/requireSession'
import { CollectionSlug } from '@/types/collections'

import { buildPixabayAttribution } from './buildAttribution'
import { downloadPixabayFile, fetchPixabayHit } from './client'
import type { PixabayApiImage, PixabayApiVideo, PixabayImportResult } from './types'

const IMAGE_EXTENSIONS = new Map([
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
])

/**
 * Pixabay forbids hotlinking its files permanently, so an import downloads the file and stores it
 * as an ordinary upload: attributed, flagged, through the local API so the collection's hooks run.
 */
const createImport = async ({
  collection,
  hit,
  data,
  mimetype,
  filename,
}: {
  collection: typeof CollectionSlug.MediaImages | typeof CollectionSlug.MediaVideos
  hit: PixabayApiImage | PixabayApiVideo
  data: Buffer
  mimetype: string
  filename: string
}): Promise<PixabayImportResult> => {
  const payload = await getPayload({
    config,
  })

  const doc = await payload.create({
    collection,
    data: {
      generatorFlags: ['pixabay-import'],
      attribution: buildPixabayAttribution({
        user: hit.user,
        userId: hit.user_id,
      }),
    },
    file: {
      data,
      name: filename,
      mimetype,
      size: data.byteLength,
    },
  })

  return {
    id: String(doc.id),
    url: doc.url ?? null,
  }
}

/**
 * Imports one Pixabay image into `MediaImages`, in the largest size the API key may download: the
 * original and Full HD only for accounts approved for full API access, otherwise 1280 px.
 */
export const importPixabayImage = async ({ id }: { id: string }): Promise<PixabayImportResult> => {
  await requireSession()

  const image = await fetchPixabayHit<PixabayApiImage>('images', id)
  const url = image.imageURL || image.fullHDURL || image.largeImageURL
  const { data, mimetype } = await downloadPixabayFile(url, 'image/jpeg')

  return createImport({
    collection: CollectionSlug.MediaImages,
    hit: image,
    data,
    mimetype,
    filename: `pixabay-${image.id}.${IMAGE_EXTENSIONS.get(mimetype) ?? 'jpg'}`,
  })
}

/**
 * Imports one Pixabay video into `MediaVideos` in its `medium` rendition (1080p, older videos
 * 720p), which every video has; the 4K `large` one is missing on many and runs to hundreds of MB.
 */
export const importPixabayVideo = async ({ id }: { id: string }): Promise<PixabayImportResult> => {
  await requireSession()

  const video = await fetchPixabayHit<PixabayApiVideo>('videos', id)
  const { data, mimetype } = await downloadPixabayFile(video.videos.medium.url, 'video/mp4')

  return createImport({
    collection: CollectionSlug.MediaVideos,
    hit: video,
    data,
    mimetype,
    filename: `pixabay-${video.id}.mp4`,
  })
}
