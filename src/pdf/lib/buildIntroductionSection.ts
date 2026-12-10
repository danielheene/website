import { RESUME_PAGE_SLUG } from '@/collections/Pages/constants'
import { fetchGlobalUserSettings } from '@/lib/fetchers'
import { fetchPageBySlugRaw } from '@/lib/fetchers/fetchPageBySlug'
import { DocumentSectionType, IntroductionSection } from '@/pdf/types'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { BlockSlug } from '@/types/blocks'

/**
 * The introduction: name and job title over the text of the published résumé page's About Me
 * block. The page is read uncached: this runs in the job worker, outside Next.
 */
export const buildIntroductionSection = async (
  locale: BilingualLanguage,
): Promise<IntroductionSection> => {
  const [{ name, jobTitle }, page] = await Promise.all([
    fetchGlobalUserSettings(locale),
    fetchPageBySlugRaw(RESUME_PAGE_SLUG, false, locale),
  ])

  const [aboutMe] = (page?.sections ?? []).flatMap((block) =>
    block.blockType === BlockSlug.ResumeAboutMe ? [block] : [],
  )

  if (!aboutMe?.caption?.root.children.length) {
    throw new Error(
      `The published "${RESUME_PAGE_SLUG}" page has no About Me block with text — add one before generating a resume document.`,
    )
  }

  return {
    type: DocumentSectionType.Introduction,
    data: {
      headline: `${name}, ${jobTitle}`,
      content: aboutMe.caption,
    },
  }
}
