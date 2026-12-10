import type { GlobalAfterChangeHook } from 'payload'

import { revalidateSiteSettings } from '@/lib/fetchers'

export const revalidateDocument: GlobalAfterChangeHook = async ({ doc, context }) => {
  if (!context.skipRevalidate) await revalidateSiteSettings()

  return doc
}
