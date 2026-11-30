import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { resolveRelations } from '@/lib/resolveRelation'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { CollectionSlug } from '@/types/collections'

export const fetchResumeSkills = async (locale: BilingualLanguage = 'en') => {
  const payload = await getPayload({
    config,
  })

  const { docs = [] } = await payload.find({
    collection: CollectionSlug.ResumeSkills,
    draft: false,
    pagination: false,
    limit: 0,
    where: {
      _status: {
        equals: 'published',
      },
    },
  })

  return await resolveRelations(reduceDataToBilingualLanguage(docs, locale))
}

export const fetchResumeSkillsCached = async (locale: BilingualLanguage = 'en') => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.ResumeSkills)

  return await fetchResumeSkills(locale)
}

export const revalidateResumeSkills = async (): Promise<void> => {
  await revalidateCache({
    tags: [CollectionSlug.ResumeSkills],
  })
}
