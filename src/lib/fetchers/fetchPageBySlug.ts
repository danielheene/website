import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { resolveRelations } from '@/lib/resolveRelation'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { CollectionData, CollectionSlug } from '@/types/collections'

export type FetchedPage = Pick<
  CollectionData<CollectionSlug['Pages']>,
  'id' | 'createdAt' | 'updatedAt' | 'meta' | 'title' | 'slug' | 'hero' | 'links' | 'layout'
> &
  (
    | Required<{
        layout: 'sections'
        sections: CollectionData<CollectionSlug['Pages']>['sections']
        richText: null
      }>
    | Required<{
        layout: 'richText'
        richText: CollectionData<CollectionSlug['Pages']>['richText']
        sections: null
      }>
  )

/**
 * Fetches a raw page document by its slug, optionally including draft content, and reduces localized data to the requested bilingual language.
 * Uncached, so it also runs outside Next, where `cacheLife()` throws (the résumé PDF, built in the job worker).
 *
 * @param slug - The page slug to search for.
 * @param draft - Whether to include draft content in the lookup.
 * @param locale - The bilingual language used to reduce localized page data.
 * @return The resolved page collection data when found, or null if no matching page exists or an error occurs.
 */
export async function fetchPageBySlugRaw(
  slug: string,
  draft: boolean,
  locale: BilingualLanguage,
): Promise<FetchedPage | null> {
  const payload = await getPayload({
    config,
  })

  try {
    const {
      docs: [doc],
    } = await payload.find({
      collection: CollectionSlug.Pages,
      overrideAccess: true,
      draft,
      limit: 1,
      where: draft
        ? {
            slug: {
              equals: slug,
            },
          }
        : {
            and: [
              {
                slug: {
                  equals: slug,
                },
              },
              {
                or: [
                  {
                    _status: {
                      equals: 'published' as const,
                    },
                  },
                  {
                    _status: {
                      exists: false,
                    },
                  },
                ],
              },
            ],
          },
      // everything `FetchedPage` picks: metadata and the OG card read `meta` and `updatedAt`
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        meta: true,
        title: true,
        slug: true,
        layout: true,
        hero: true,
        richText: true,
        sections: true,
        links: true,
      },
    })

    if (!doc) return null

    const page = await resolveRelations(reduceDataToBilingualLanguage(doc, locale))

    // the generated type has `layout` as a plain union, so the variant is chosen here, at runtime;
    // the other layout's field is cleared, as a page renders only the one its layout names
    return page.layout === 'sections'
      ? { ...page, layout: 'sections', sections: page.sections ?? [], richText: null }
      : { ...page, layout: 'richText', richText: page.richText ?? null, sections: null }
  } catch (error) {
    console.error('[fetchPageBySlug]', extractErrorMessage(error))

    return null
  }
}

/**
 * Fetches a page by its slug and locale using the configured cache.
 *
 * The cached result is tagged by the pages collection and the specific page slug,
 * allowing cache invalidation for either the full collection or an individual page.
 *
 * @param slug - The unique slug of the page to fetch.
 * @param locale - The language locale used to retrieve the localized page data.
 * @return The matching page collection data, or null if no page is found.
 */
async function fetchPageBySlugCached(
  slug: string,
  locale: BilingualLanguage,
): Promise<FetchedPage | null> {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.Pages, `${CollectionSlug.Pages}:${slug}`)

  return fetchPageBySlugRaw(slug, false, locale)
}

/**
 * Fetches a page by its slug, optionally retrieving the draft version and using the specified locale.
 *
 * @param params - The parameters used to fetch the page.
 * @param params.slug - The slug of the page to fetch.
 * @param params.draft - Whether to fetch the draft version of the page.
 * @param params.locale - The locale to use when fetching the page.
 * @return A promise that resolves to the matching page data, or null if no page is found.
 */
export async function fetchPageBySlug({
  slug = 'home',
  draft = false,
  locale = 'en',
}: {
  slug?: string
  draft?: boolean
  locale?: BilingualLanguage
}): Promise<FetchedPage | null> {
  if (draft) {
    return fetchPageBySlugRaw(slug, true, locale)
  }

  return fetchPageBySlugCached(slug, locale)
}
