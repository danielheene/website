import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { fetchNavMenusSlugsRaw } from '@/lib/fetchers/fetchNavMenusSlugs'
import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { matchesSlugPattern } from '@/lib/matchesSlugPattern'
import { resolveRelations } from '@/lib/resolveRelation'
import { BilingualLanguage } from '@/types/bilingualLanguage'
import { CollectionData, CollectionSlug } from '@/types/collections'

export type FetchedNavMenu = Pick<
  CollectionData<CollectionSlug['NavMenus']>,
  'id' | 'slug' | 'title' | 'entries'
>

export async function fetchNavMenusBySlugPatternRaw(
  slugPattern: string,
  draft: boolean,
  locale: BilingualLanguage,
): Promise<FetchedNavMenu[] | null> {
  const payload = await getPayload({
    config,
  })

  const slugs = await fetchNavMenusSlugsRaw(draft)

  if (!slugs) return null

  // the slug list holds published menus only outside draft mode, so this filters by status too
  const matchedSlugs = slugs.filter((slug) => matchesSlugPattern(slug, slugPattern))

  if (!matchedSlugs.length) return []

  try {
    const { docs } = await payload.find({
      collection: CollectionSlug.NavMenus,
      overrideAccess: true,
      draft,
      limit: 0,
      sort: 'slug',
      where: {
        slug: {
          in: matchedSlugs,
        },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        entries: true,
      },
    })

    return resolveRelations(reduceDataToBilingualLanguage(docs, locale))
  } catch (error) {
    console.error('[fetchNavMenusBySlugPattern]', extractErrorMessage(error))

    return null
  }
}

export async function fetchNavMenusBySlugPatternCached(
  slugPattern: string,
  locale: BilingualLanguage,
): Promise<FetchedNavMenu[] | null> {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.NavMenus, `${CollectionSlug.NavMenus}:${slugPattern}`)

  return fetchNavMenusBySlugPatternRaw(slugPattern, false, locale)
}

export async function fetchNavMenusBySlugPattern({
  slugPattern,
  draft = false,
  locale = 'en',
}: {
  slugPattern: string
  draft?: boolean
  locale?: BilingualLanguage
}): Promise<FetchedNavMenu[] | null> {
  if (draft) {
    return fetchNavMenusBySlugPatternRaw(slugPattern, true, locale)
  }

  return fetchNavMenusBySlugPatternCached(slugPattern, locale)
}
