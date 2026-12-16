import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { PUBLISHED_OR_UNVERSIONED_WHERE } from '@/lib/access/publishedWhere'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { isDraftMode } from '@/lib/isDraftMode'
import { CollectionSlug } from '@/types/collections'
import type { BlogPostData } from '@/types/payload'

export type PostTeaser = Pick<BlogPostData, 'id' | 'slug' | 'title' | 'hero'>

/**
 * The title, slug and hero of the given posts, keyed by id. Outside draft mode only published
 * posts; a missing or unpublished post is left out. Cached under the `posts` tag (Next skips the
 * cache in draft mode, where the newest drafts are read).
 */
async function loadPostTeasers(ids: string[]): Promise<PostTeaser[]> {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.BlogPosts)

  if (ids.length === 0) return []

  const draft = await isDraftMode()

  try {
    const payload = await getPayload({ config })

    const { docs } = await payload.find({
      collection: CollectionSlug.BlogPosts,
      overrideAccess: true,
      draft,
      pagination: false,
      limit: ids.length,
      // the hero's media and a video's thumbnails
      depth: 2,
      select: { slug: true, title: true, hero: true },
      where: {
        and: [{ id: { in: ids } }, ...(draft ? [] : [PUBLISHED_OR_UNVERSIONED_WHERE])],
      },
    })

    return docs
  } catch (error) {
    console.error('[fetchPostTeasers]', extractErrorMessage(error))

    return []
  }
}

export const fetchPostTeasers = async (ids: string[]): Promise<Map<string, PostTeaser>> => {
  // sorted and unique, so the same posts share one cache entry
  const docs = await loadPostTeasers([...new Set(ids)].toSorted((a, b) => a.localeCompare(b)))

  return new Map(docs.map((doc) => [doc.id, doc]))
}
