'use server'

import { requireSession } from '@/lib/actions/requireSession'
import { generateMetaTitleCore } from '@/lib/generateMetaTitle.core'

/** Server-action entry point for the admin's meta title field. */
export const generateMetaTitle = async (title: string) => {
  await requireSession()

  return generateMetaTitleCore(title)
}
