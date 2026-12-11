import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { PUBLISHED_OR_UNVERSIONED_WHERE } from '@/lib/access/publishedWhere'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { CollectionSlug } from '@/types/collections'

export async function fetchNavMenusSlugsRaw(draft: boolean): Promise<string[] | null> {
  const payload = await getPayload({
    config,
  })

  try {
    const { docs } = await payload.find({
      collection: CollectionSlug.NavMenus,
      overrideAccess: true,
      draft,
      limit: 0,
      // the local API skips access control, so outside draft mode unpublished menus are filtered here
      ...(!draft && { where: PUBLISHED_OR_UNVERSIONED_WHERE }),
      select: {
        slug: true,
      },
    })

    return docs.map((doc) => doc.slug)
  } catch (error) {
    console.error('[fetchNavMenusSlugs]', extractErrorMessage(error))

    return null
  }
}

export async function fetchNavMenusSlugsCached(): Promise<string[] | null> {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.NavMenus, `${CollectionSlug.NavMenus}-slugs`)

  return fetchNavMenusSlugsRaw(false)
}

export async function fetchNavMenusSlugs(draft = false): Promise<string[] | null> {
  if (draft) {
    return fetchNavMenusSlugsRaw(true)
  }

  return fetchNavMenusSlugsCached()
}
