import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePDFGeneratorSettings } from '@/lib/fetchers'

export const revalidateDocument: GlobalAfterChangeHook = async ({ doc, context }) => {
  if (!context.skipRevalidate) await revalidatePDFGeneratorSettings()

  return doc
}
