import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, TypeWithID } from 'payload'

import { generateContentPath } from '@/lib/generateContentPath'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { type ContentCollection, contentTags } from '@/lib/revalidation/tags'

type ContentDoc = TypeWithID & {
  slug: string
  _status?: 'draft' | 'published' | null
}

// every content collection has drafts; previousDoc is empty on create
const isPublished = (doc?: Partial<ContentDoc>): boolean => doc?._status === 'published'

/**
 * Clears the content caches when a published page, post or topic changes, is unpublished,
 * renamed or deleted. A draft save of an unpublished document changes nothing the cache holds,
 * which matters with autosave.
 */
export const revalidateContentHooks = (collection: ContentCollection) => {
  const tags = contentTags(collection)
  const pathOf = (slug: string) => generateContentPath(collection, slug)

  return {
    afterChange: (async ({ doc, previousDoc, context, req: { payload } }) => {
      if (context.skipRevalidate) return doc

      const published = isPublished(doc)
      const wasPublished = isPublished(previousDoc)

      if (!published && !wasPublished) return doc

      const paths = published ? [pathOf(doc.slug)] : []

      // unpublished or renamed: the old path still holds the published version
      if (wasPublished && (!published || previousDoc.slug !== doc.slug)) {
        paths.push(pathOf(previousDoc.slug))
      }

      payload.logger.info(`Revalidating ${collection}: ${paths.join(', ')}`)

      await revalidateCache({ tags, paths })

      return doc
    }) satisfies CollectionAfterChangeHook<ContentDoc>,
    afterDelete: (async ({ doc, context }) => {
      if (context.skipRevalidate || !isPublished(doc)) return doc

      await revalidateCache({ tags, paths: [pathOf(doc.slug)] })

      return doc
    }) satisfies CollectionAfterDeleteHook<ContentDoc>,
  }
}
