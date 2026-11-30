import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { resolveRelations } from '@/lib/resolveRelation'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { CollectionSlug } from '@/types/collections'

export const fetchResumeJobs = async (locale: BilingualLanguage = 'en') => {
  const payload = await getPayload({
    config,
  })

  const { docs = [] } = await payload.find({
    collection: CollectionSlug.ResumeJobs,
    draft: false,
    pagination: false,
    limit: 0,
    // runs with overrideAccess, so never-published drafts must be excluded here
    where: {
      _status: {
        equals: 'published',
      },
    },
    // Latest position first, on the website and in the PDF.
    sort: '-startDate',
  })

  return await resolveRelations(reduceDataToBilingualLanguage(docs, locale))
}

export const fetchResumeJobsCached = async (locale: BilingualLanguage = 'en') => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.ResumeJobs)

  return await fetchResumeJobs(locale)
}

export const revalidateResumeJobs = async (): Promise<void> => {
  await revalidateCache({
    tags: [CollectionSlug.ResumeJobs],
  })
}
