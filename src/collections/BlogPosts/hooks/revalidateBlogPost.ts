import type { CollectionAfterChangeHook } from 'payload'

import { generateContentPath } from '@/lib/generateContentPath'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CONTENT_TAGS } from '@/lib/revalidation/tags'
import { CollectionSlug } from '@/types/collections'
import type { BlogPostData } from '@/types/payload'

export const revalidateBlogPost: CollectionAfterChangeHook<BlogPostData> = async ({
  doc,
  context,
  previousDoc,
  req: { payload },
}) => {
  if (context.skipRevalidate) return doc

  const wasPublished = previousDoc?._status === 'published'
  const setUnpublished = wasPublished && doc._status !== 'published'
  const setNewSlug = wasPublished && previousDoc.slug !== doc.slug

  const paths: string[] = []

  if (doc._status === 'published') {
    paths.push(generateContentPath(CollectionSlug.BlogPosts, doc.slug))
  }

  if (setNewSlug || setUnpublished) {
    paths.push(generateContentPath(CollectionSlug.BlogPosts, previousDoc.slug))
  }

  // listings, the RSS feed and the sitemap cache post queries under the posts tag; pages, topics
  // and menus link posts. A draft save changes nothing the cache holds.
  const tags = doc._status === 'published' || setUnpublished ? CONTENT_TAGS : []

  if (paths.length > 0) payload.logger.info(`Revalidating posts: ${paths.join(', ')}`)

  await revalidateCache({
    tags,
    paths,
  })

  return doc
}
