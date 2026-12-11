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
export const fetchResumeProjects = async (locale: BilingualLanguage = 'en', draft = false) => {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection: CollectionSlug.ResumeProjects,
    draft,
    pagination: false,
    limit: 0,
    // runs with overrideAccess, so outside draft mode never-published drafts are excluded here
    where: draft ? undefined : PUBLISHED_WHERE,
  })

  return await resolveRelations(reduceDataToBilingualLanguage(docs, locale))
}

export const fetchResumeProjectsCached = async (locale: BilingualLanguage = 'en') => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.ResumeProjects)

  // in draft mode Next neither reads nor stores this cache entry
  return await fetchResumeProjects(locale, await isDraftMode())
}
