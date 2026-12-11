import type { GlobalAfterChangeHook } from 'payload'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import type { RegisteredGlobalSlug } from '@/types/globals'

/** Clears the cache tag a global's fetcher caches under, which is the global's slug. */
export const revalidateGlobal =
  (slug: RegisteredGlobalSlug): GlobalAfterChangeHook =>
  async ({ doc, context }) => {
    if (!context.skipRevalidate) await revalidateCache({ tags: [slug] })

    return doc
  }
