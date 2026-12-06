import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { isDraftMode } from '@/lib/isDraftMode'
import { CollectionSlug } from '@/types/collections'
import type { Topic } from '@/types/payload'

/**
 * A blog topic by slug, cached under the topics tag: the published version, or in draft mode
 * (where Next neither reads nor stores the cache entry) the newest one.
 */
export const fetchTopicBySlug = async (slug: string): Promise<Topic | null> => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.BlogTopics)

  const draft = await isDraftMode()

  const payload = await getPayload({
    config,
  })

  const { docs = [] } = await payload.find({
    collection: CollectionSlug.BlogTopics,
    draft,
    limit: 1,
    pagination: false,
    // without a user, access control hides everything but published topics
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  // SAFETY: the query reads the full document at default depth, which is the generated Topic
  return (docs[0] as Topic) ?? null
}
