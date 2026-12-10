import { fetchResumeJobs } from '@/lib/fetchers'
import { generateExperienceInterval, reduceDataToBilingualLanguage, translate } from '@/lib/i18n'
import { DocumentSectionType, WorkExperienceSection } from '@/pdf/types'
import type { BilingualLanguage } from '@/types/bilingualLanguage'

export const buildWorkExperienceSection = async (
  locale: BilingualLanguage,
): Promise<WorkExperienceSection> => {
  const data = await fetchResumeJobs(locale)
  const jobs = reduceDataToBilingualLanguage(data)

  return {
    type: DocumentSectionType.WorkExperience,
    data: {
      headline: translate(locale, 'document.workExperience.headline'),
      entries: jobs.map(({ title, employer, startDate, endDate, tasks }) => ({
        title: `${title}, ${employer}`,
        interval: generateExperienceInterval({
          startDate,
          endDate: endDate ?? undefined,
          locale,
        }),
        tasks: (tasks ?? []).flatMap(({ task }) => (task ? [{ task }] : [])),
      })),
    },
  }
}
