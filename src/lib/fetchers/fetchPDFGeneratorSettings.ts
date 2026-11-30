import { cacheLife, cacheTag } from 'next/cache'
import config from '@payload-config'
import { getPayload } from 'payload'

import { reduceDataToBilingualLanguage } from '@/lib/i18n'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { type GlobalData, GlobalSlug } from '@/types/globals'

export const fetchPDFGeneratorSettings = async (
  locale: BilingualLanguage = 'en',
): Promise<GlobalData<GlobalSlug['PDFGeneratorSettings']>> => {
  const payload = await getPayload({
    config,
  })

  const data = await payload.findGlobal({
    slug: GlobalSlug.PDFGeneratorSettings,
    draft: false,
  })

  return reduceDataToBilingualLanguage(data, locale)
}

export const fetchPDFGeneratorSettingsCached = async (locale: BilingualLanguage = 'en') => {
  'use cache'
  cacheLife('max')
  cacheTag(GlobalSlug.PDFGeneratorSettings)

  return await fetchPDFGeneratorSettings(locale)
}

export const revalidatePDFGeneratorSettings = async (): Promise<void> => {
  await revalidateCache({
    tags: [GlobalSlug.PDFGeneratorSettings],
  })
}
