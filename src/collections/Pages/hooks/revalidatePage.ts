import type { CollectionAfterChangeHook } from 'payload'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CONTENT_TAGS } from '@/lib/revalidation/tags'
import type { Page } from '@/types/payload'

export const toPagePath = (slug: string) => (slug === 'home' ? '/' : `/${slug}`)

export const revalidatePage: CollectionAfterChangeHook<Page> = async ({
  doc,
  previousDoc,
  req: { context, payload },
}) => {
  if (context.skipRevalidate) return doc

  const wasPublished = previousDoc?._status === 'published'
  const paths: string[] = []

  if (doc._status === 'published') {
    paths.push(toPagePath(doc.slug))
  }

  // unpublished or renamed: the old path still holds the published version
  if (wasPublished && (doc._status !== 'published' || previousDoc.slug !== doc.slug)) {
    paths.push(toPagePath(previousDoc.slug))
  }

  payload.logger.info(`Revalidating pages: ${paths.join(', ') || '(tags only)'}`)

  await revalidateCache({
    // the sitemap caches page queries under the pages tag; posts, topics and menus link pages
    tags: CONTENT_TAGS,
    paths,
  })

  return doc
}
