import type { GlobalUserSettings, PDFGeneratorSettings, SiteSettings } from '@/types/payload'

type GlobalData<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>

/** Host and URL are left out: they are derived from the environment when read. */
export const SITE_SETTINGS: Partial<GlobalData<SiteSettings>> = {
  general: {
    siteName: 'daniel.heene.io',
    category: 'website',
    titleTemplate: '{title | trunc50 } | {siteName}',
  },
}

/**
 * Only what the site publishes anyway (the public `/llms.txt` takes the same fields). Address,
 * phone, email, tax and VAT IDs, DUNS and birth data stay out: this repository is public.
 */
export const GLOBAL_USER_SETTINGS: Partial<GlobalData<GlobalUserSettings>> = {
  firstName: 'Daniel',
  lastName: 'Heene',
  pronouns: 'he/him',
  jobTitle: 'Senior TypeScript Engineer',
  url: 'https://daniel.heene.io',
  homeLocation: 'Cologne, Germany',
  sameAs: [
    {
      icon: 'github',
      name: 'GitHub',
      url: 'https://github.com/danielheene',
    },
    {
      icon: 'linkedin',
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/in/danielheene/',
    },
    {
      icon: 'xing',
      name: 'Xing',
      url: 'https://www.xing.com/profile/Daniel_Heene',
    },
  ],
  languages: [
    {
      language: 'de',
      proficiency: 'native',
    },
    {
      language: 'en',
      proficiency: 'c2',
    },
  ],
}

/** The skill sorting is left out: `syncSkillSorting` rebuilds it from the skills. */
export const PDF_GENERATOR_SETTINGS: Partial<GlobalData<PDFGeneratorSettings>> = {
  documentTitleTemplate: 'Resume {date | yyyy}-{date | MM}-{date | dd} [{customId}]',
  filenameTemplate:
    '{firstName}{lastName}_Resume_{locale | uppercase}_{date | yyyy}-{date | MM}-{date | dd}_[{customId}]',
  generateThrottle: 900000,
  maximumRetries: 5,
  timeoutBetweenJobs: 14400000,
}
