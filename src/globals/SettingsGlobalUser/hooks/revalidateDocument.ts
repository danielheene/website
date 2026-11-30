import type { GlobalAfterChangeHook } from 'payload'

import { revalidateGlobalUserSettings } from '@/lib/fetchers'

export const revalidateDocument: GlobalAfterChangeHook = async ({ doc, context }) => {
  if (!context.skipRevalidate) await revalidateGlobalUserSettings()

  return doc
}
