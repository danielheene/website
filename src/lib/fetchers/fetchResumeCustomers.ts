import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { PUBLISHED_WHERE } from '@/lib/access/publishedWhere'
import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { isDraftMode } from '@/lib/isDraftMode'
import { resolveRelations } from '@/lib/resolveRelation'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { CollectionSlug } from '@/types/collections'

/**
 * Published résumé data, or with `draft` the newest version of every document, drafts included.
 */
export const fetchResumeCustomers = async (locale: BilingualLanguage = 'en', draft = false) => {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection: CollectionSlug.ResumeCustomers,
    draft,
    pagination: false,
    limit: 0,
    // the logo itself is served by the logo endpoint
    select: {
      title: true,
      slug: true,
      updatedAt: true,
    },
    // runs with overrideAccess, so outside draft mode never-published drafts are excluded here
    where: draft ? undefined : PUBLISHED_WHERE,
  })

  return resolveRelations(reduceDataToBilingualLanguage(docs, locale))
}

export const fetchResumeCustomersCached = async (locale: BilingualLanguage = 'en') => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.ResumeCustomers)

  // in draft mode Next neither reads nor stores this cache entry
  return await fetchResumeCustomers(locale, await isDraftMode())
}
