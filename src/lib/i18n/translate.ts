import { format } from 'date-fns'
import dedent from 'dedent'
import { get } from 'lodash-es'
import pupa from 'pupa'

import { AdminGroupValue } from '@/types/admin-panel'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import type { LanguageCode, LanguageProficiency, SkillType } from '@/types/payload'

const translations = {
  en: {
    adminPanel: {
      navGroupLabel: {
        general: 'General',
        blog: 'Blog',
        resume: 'Resume',
        media: 'Media',
        settings: 'Settings',
      } satisfies Record<AdminGroupValue, string>,
    },
    document: {
      title: 'Resume of {name}',
      footer: {
        generatedNotice: dedent`
          This document was auto-generated. For the English version, update
          info, and an integrity validator, visit: {documentUrl}
        `,
        pagination: 'Page {pageNumber} of {totalPages}',
      },
      workExperience: {
        headline: 'Work Experience',
      },
    },
    interval: {
      finished: '{startDate | MM}/{startDate | yyyy} - {endDate | MM}/{endDate | yyyy}',
      ongoing: 'since {startDate | MM}/{startDate | yyyy}',
    },
    language: {
      label: {
        singular: 'Language',
        plural: 'Languages',
      },
      name: {
        cs: 'Czech',
        da: 'Danish',
        de: 'German',
        en: 'English',
        es: 'Spanish',
        et: 'Estonian',
        fi: 'Finnish',
        fr: 'French',
        hu: 'Hungarian',
        ja: 'Japanese',
        lv: 'Latvian',
        lt: 'Lithuanian',
        no: 'Norwegian',
        it: 'Italian',
        nl: 'Dutch',
        pl: 'Polish',
        pt: 'Portuguese',
        ro: 'Romanian',
        ru: 'Russian',
        sk: 'Slovak',
        sl: 'Slovenian',
        sv: 'Swedish',
        uk: 'Ukrainian',
        zh: 'Chinese',
      } satisfies Record<NonNullable<LanguageCode>, string>,
      proficiency: {
        a1: 'A1: Beginner',
        a2: 'A2: Elementary',
        b1: 'B1: Intermediate',
        b2: 'B2: Upper-Intermediate',
        c1: 'C1: Advanced',
        c2: 'C2: Proficient',
        native: 'Native',
      } satisfies Record<NonNullable<LanguageProficiency>, string>,
    },
    skill: {
      label: {
        singular: 'Skill',
        plural: 'Skills',
      },
      type: {
        programmingLanguages: 'Programming Languages',
        frameworksAndLibraries: 'Frameworks & Libraries',
        toolingAndPlatforms: 'Tooling & Platforms',
        testingAndQuality: 'Testing & Quality',
        architectureAndPatterns: 'Architecture & Patterns',
        methodologiesAndWorkingPractices: 'Methodologies & Working Practices',
      } satisfies Record<SkillType, string>,
    },
  },
  de: {
    adminPanel: {
      navGroupLabel: {
        general: 'Allgemein',
        blog: 'Blog',
        resume: 'Lebenslauf',
        media: 'Medien',
        settings: 'Einstellungen',
      } satisfies Record<AdminGroupValue, string>,
    },
    document: {
      title: 'Lebenslauf von {name}',
      footer: {
        generatedNotice: dedent`
          Dieses Dokument wurde automatisch generiert. Die englische Version, Update-
          Informationen und ein Integritäts-Validator finden Sie unter: {documentUrl}
        `,
        pagination: 'Seite {pageNumber} von {totalPages}',
      },
      workExperience: {
        headline: 'Berufserfahrung',
      },
    },
    interval: {
      finished: '{startDate | MM}/{startDate | yyyy} - {endDate | MM}/{endDate | yyyy}',
      ongoing: 'seit {startDate | MM}/{startDate | yyyy}',
    },
    language: {
      label: {
        singular: 'Sprache',
        plural: 'Sprachen',
      },
      name: {
        cs: 'Tschechisch',
        da: 'Dänisch',
        de: 'Deutsch',
        en: 'Englisch',
        es: 'Spanisch',
        et: 'Estnisch',
        fi: 'Finnisch',
        fr: 'Französisch',
        hu: 'Ungarisch',
        ja: 'Japanisch',
        lv: 'Lettisch',
        lt: 'Litauisch',
        no: 'Norwegisch',
        it: 'Italienisch',
        nl: 'Niederländisch',
        pl: 'Polnisch',
        pt: 'Portugiesisch',
        ro: 'Rumänisch',
        ru: 'Russisch',
        sk: 'Slowakisch',
        sl: 'Slowenisch',
        sv: 'Schwedisch',
        uk: 'Ukrainisch',
        zh: 'Chinesisch',
      } satisfies Record<NonNullable<LanguageCode>, string>,
      proficiency: {
        a1: 'A1: Anfänger',
        a2: 'A2: Grundkenntnisse',
        b1: 'B1: Fortgeschritten',
        b2: 'B2: Fließend',
        c1: 'C1: Verhandlungssicher',
        c2: 'C2: Nahezu muttersprachlich',
        native: 'Muttersprache',
      } satisfies Record<NonNullable<LanguageProficiency>, string>,
    },
    skill: {
      label: {
        singular: 'Qualifikation',
        plural: 'Qualifikationen',
      },
      type: {
        programmingLanguages: 'Programmiersprachen',
        frameworksAndLibraries: 'Frameworks & Libraries',
        toolingAndPlatforms: 'Tooling & Plattformen',
        testingAndQuality: 'Testing & Qualität',
        architectureAndPatterns: 'Architektur & Patterns',
        methodologiesAndWorkingPractices: 'Methoden & Arbeitsweise',
      } satisfies Record<SkillType, string>,
    },
  },
}

type StringPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${StringPaths<T[K]>}`
}[keyof T & string]

export type TranslationKey = StringPaths<(typeof translations)[BilingualLanguage]>

export const translate = (
  locale: 'en' | 'de',
  key: TranslationKey,
  values?: Record<string, string>,
) => {
  const template: string | undefined = get(translations[locale], key)

  if (!template) {
    console.warn(`Missing translation for key ${key}`)

    return key
  }

  return pupa(template, values || {}, {
    filters: {
      MM: (value) => format(String(value), 'MM'),
      dd: (value) => format(String(value), 'dd'),
      yyyy: (value) => format(String(value), 'yyyy'),
    },
  })
}
