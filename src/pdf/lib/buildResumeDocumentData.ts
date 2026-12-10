import { ZodSafeParseResult } from 'zod'

import { fetchGlobalUserSettings } from '@/lib/fetchers'
import { translate } from '@/lib/i18n'
import { buildDocumentHeader } from '@/pdf/lib/buildDocumentHeader'
import { buildIntroductionSection } from '@/pdf/lib/buildIntroductionSection'
import { buildLanguageSection } from '@/pdf/lib/buildLanguageSection'
import { buildSkillSections } from '@/pdf/lib/buildSkillSections'
import { buildWorkExperienceSection } from '@/pdf/lib/buildWorkExperienceSection'
import { documentSchema } from '@/pdf/schemas'
import { DocumentData } from '@/pdf/types'
import type { BilingualLanguage } from '@/types/bilingualLanguage'

interface GenerateResumeDocumentArgs {
  isDraftMode: boolean
  locale: BilingualLanguage
  documentUrl: string
  creationDate: Date
}

export const buildResumeDocumentData = async (
  args: GenerateResumeDocumentArgs,
): Promise<ZodSafeParseResult<DocumentData>> => {
  const { documentUrl, creationDate, isDraftMode } = args
  const locale: BilingualLanguage = args?.locale === 'de' ? 'de' : 'en'
  const language = locale === 'en' ? 'en_EN' : 'de_DE'

  const { name } = await fetchGlobalUserSettings(locale)

  return documentSchema.safeParse({
    isDraftMode,
    locale,
    documentUrl,
    document: {
      author: name ?? '',
      title: translate(locale, 'document.title', {
        name: name ?? '',
      }),
      creationDate,
      language,
    },

    header: await buildDocumentHeader(locale),
    sections: [
      await buildIntroductionSection(locale),
      await buildWorkExperienceSection(locale),
      await buildSkillSections(locale),
      await buildLanguageSection(locale),
    ].flat(),
  })
}
