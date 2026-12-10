import type { BasePayload, CollectionSlug as PayloadCollectionSlug } from 'payload'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import type { ReferencesCustomConfig } from '@/plugins/references'
import { isReferenceTracked } from '@/plugins/references/excludedCollections'
import { CollectionSlug } from '@/types/collections'

import { syncReferences } from './syncReferences'

export type ReferenceIndexRebuild = {
  documents: number
  references: number
}

const PAGE_SIZE = 100

/**
 * Rebuilds the reference index from every tracked collection and global, reading each document
 * as the save-time sync does: its newest version, drafts included.
 *
 * Each source's rows are replaced in place, then every row older than the run is deleted: those
 * belong to sources that no longer exist. Emptying the table first instead would leave the delete
 * guard blind until the run finishes.
 */
export const rebuildReferenceIndex = async (
  payload: BasePayload,
): Promise<ReferenceIndexRebuild> => {
  // SAFETY: the references plugin writes this shape into `config.custom.references`
  const { trackCollections } = (payload.config.custom?.references ?? {}) as ReferencesCustomConfig
  const startedAt = new Date().toISOString()

  let documents = 0
  let references = 0

  for (const { config } of Object.values(payload.collections)) {
    if (!isReferenceTracked(config.slug)) continue

    // SAFETY: the slug comes from the loaded config, so it names a registered collection
    const collection = config.slug as PayloadCollectionSlug

    // oldest first, so a document created during the run lands on a later page instead of
    // shifting the ones already walked
    for (let page = 1; ; page++) {
      const result = await payload.find({
        collection,
        depth: 0,
        draft: Boolean(config.versions?.drafts),
        limit: PAGE_SIZE,
        page,
        sort: 'createdAt',
      })

      for (const doc of result.docs) {
        references += await syncReferences({
          payload,
          sourceCollection: collection,
          sourceId: String(doc.id),
          data: doc,
          fields: config.fields,
          blocks: payload.config.blocks,
          only: trackCollections,
        })
      }

      documents += result.docs.length

      if (!result.hasNextPage) break
    }
  }

  for (const global of payload.config.globals) {
    const data = await payload.findGlobal({
      // SAFETY: the slug comes from the loaded config, so it names a registered global
      slug: global.slug as never,
      depth: 0,
      draft: Boolean(global.versions?.drafts),
    })

    references += await syncReferences({
      payload,
      sourceCollection: global.slug,
      sourceId: global.slug,
      sourceType: 'global',
      data,
      fields: global.fields,
      blocks: payload.config.blocks,
      only: trackCollections,
    })
  }

  await payload.delete({
    collection: CollectionSlug.DocumentReferences,
    where: {
      createdAt: {
        less_than: startedAt,
      },
    },
  })

  // the media credits list where each file is used
  await revalidateCache({
    tags: [CollectionSlug.DocumentReferences],
  })

  return { documents, references }
}
