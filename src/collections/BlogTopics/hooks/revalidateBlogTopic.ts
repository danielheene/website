import type { CollectionAfterChangeHook } from 'payload'

import { FEATURED_TOPICS_TAG } from '@/lib/blog/featuredTopics'
import { generateContentPath } from '@/lib/generateContentPath'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CONTENT_TAGS } from '@/lib/revalidation/tags'
import { CollectionData, CollectionSlug } from '@/types/collections'

export const revalidateBlogTopic: CollectionAfterChangeHook<
  CollectionData<CollectionSlug['BlogTopics']>
> = async ({ doc, previousDoc, context, req: { payload } }) => {
  if (context.skipRevalidate) return doc

  const paths = [generateContentPath(CollectionSlug.BlogTopics, doc.slug)]

  if (previousDoc?.slug && previousDoc.slug !== doc.slug) {
    paths.push(generateContentPath(CollectionSlug.BlogTopics, previousDoc.slug))
  }

  payload.logger.info(`Revalidating topics: ${paths.join(', ')}`)

  await revalidateCache({
    // topic lookups and the sitemap cache under the topics tag; posts populate their topics,
    // pages and menus link them, and the featured-topics navigation lists them
    tags: [...CONTENT_TAGS, FEATURED_TOPICS_TAG],
    paths,
  })

  return doc
}
