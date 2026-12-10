import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { CollectionData, CollectionSlug } from '@/types/collections'

export type LatestResumeDocument = Pick<
  CollectionData<CollectionSlug['ResumeDocuments']>,
  | 'id'
  | 'title'
  | 'createdAt'
  | 'slug'
  | 'document_en'
  | 'checksum_en'
  | 'thumbnails_en'
  | 'document_de'
  | 'checksum_de'
  | 'thumbnails_de'
>

/**
 * Narrower than the broad `CollectionSlug.ResumeDocuments` tag, so a new document (see
 * `revalidateResumeDocumentHooks`) clears "latest" without the per-slug reads. It equals the
 * per-slug tag `fetchDocumentBySlug` gives `/resume/latest`, so one revalidation covers both.
 */
export const LATEST_RESUME_DOCUMENT_TAG = `${CollectionSlug.ResumeDocuments}:latest`

/**
 * Reads the newest `ResumeDocuments` doc directly — no KV indirection.
 * Nothing outside Next (the `worker` job queue that creates these documents
 * never reads "latest" back, only writes new ones) consumes this value, so
 * there was no cross-process reason to cache it anywhere but here.
 */
export const fetchLatestResumeDocument = async (): Promise<LatestResumeDocument | null> => {
  'use cache'
  cacheLife('max')
  cacheTag(LATEST_RESUME_DOCUMENT_TAG)

  const payload = await getPayload({
    config,
  })

  const {
    docs: [latest],
  } = await payload.find({
    collection: CollectionSlug.ResumeDocuments,
    limit: 1,
    pagination: false,
    sort: '-createdAt',
    select: {
      id: true,
      title: true,
      createdAt: true,
      slug: true,
      document_en: true,
      checksum_en: true,
      thumbnails_en: true,
      document_de: true,
      checksum_de: true,
      thumbnails_de: true,
    },
  })

  // SAFETY: the select above picks exactly the fields of LatestResumeDocument
  return (latest as LatestResumeDocument) ?? null
}
