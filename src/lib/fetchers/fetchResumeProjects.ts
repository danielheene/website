import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { resolveRelations } from '@/lib/resolveRelation'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { CollectionSlug } from '@/types/collections'

export const fetchResumeProjects = async (locale: BilingualLanguage = 'en') => {
  const payload = await getPayload({
    config,
  })

  const { docs = [] } = await payload.find({
    collection: CollectionSlug.ResumeProjects,
    draft: false,
    pagination: false,
    limit: 0,
    // runs with overrideAccess, so never-published drafts must be excluded here
    where: {
      _status: {
        equals: 'published',
      },
    },
  })

  return await resolveRelations(reduceDataToBilingualLanguage(docs, locale))
}

export const fetchResumeProjectsCached = async (locale: BilingualLanguage = 'en') => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.ResumeProjects)

  return await fetchResumeProjects(locale)
}

export const revalidateResumeProjects = async (): Promise<void> => {
  await revalidateCache({
    tags: [CollectionSlug.ResumeProjects],
  })
}
