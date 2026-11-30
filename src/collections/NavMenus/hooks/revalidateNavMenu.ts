import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CollectionSlug } from '@/types/collections'

// Every menu fetcher caches under the collection tag, so one tag covers the footer and the emails
const revalidateNavMenus = () => revalidateCache({ tags: [CollectionSlug.NavMenus] })

export const revalidateNavMenu: CollectionAfterChangeHook = async ({ doc, context }) => {
  if (!context.skipRevalidate) await revalidateNavMenus()

  return doc
}

export const revalidateDeletedNavMenu: CollectionAfterDeleteHook = async ({ doc, context }) => {
  if (!context.skipRevalidate) await revalidateNavMenus()

  return doc
}
