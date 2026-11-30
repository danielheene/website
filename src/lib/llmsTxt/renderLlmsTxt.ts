import { translate } from '@/lib/i18n'
import type { LanguageCode, LanguageProficiency } from '@/types/payload'

export type LlmsTxtLink = {
  title: string
  url: string
  description?: string | null
}

/**
 * The public facts about the site owner. Address, phone, tax IDs, birth data
 * and the email address are left out on purpose: llms.txt is scraped into
 * training data far more readily than the JSON-LD it mirrors.
 */
export type LlmsTxtAuthor = {
  name?: string | null
  jobTitle?: string | null
  homeLocation?: string | null
  worksFor?: {
    name?: string | null
    url?: string | null
  } | null
  languages?:
    | {
        language?: LanguageCode | null
        proficiency?: LanguageProficiency | null
      }[]
    | null
  profiles?:
    | {
        name?: string | null
        url?: string | null
      }[]
    | null
  skills?: string[]
}

export type LlmsTxtInput = {
  siteName?: string | null
  description?: string | null
  author: LlmsTxtAuthor
  resumePageUrl?: string
  latestResumeUrl: string
  resumeValidateUrl: string
  contactUrl?: string
  pages: LlmsTxtLink[]
  posts: LlmsTxtLink[]
  topics: LlmsTxtLink[]
}

const escapeLinkText = (text: string) => text.replace(/[[\]]/g, '')

const escapeDescription = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\\`()[\]]/g, (char) => `\\${char}`)

const link = ({ title, url, description }: LlmsTxtLink): string => {
  const suffix = description?.trim() ? `: ${escapeDescription(description)}` : ''

  return `- [${escapeLinkText(title)}](${url})${suffix}`
}

const section = (heading: string, links: LlmsTxtLink[]): string[] =>
  links.length > 0 ? [`## ${heading}`, '', ...links.map(link), ''] : []

const joinList = (items: string[]): string =>
  items.length <= 1
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

const authorSentence = ({ name, jobTitle, homeLocation, worksFor }: LlmsTxtAuthor): string => {
  const owner = name?.trim()

  if (!owner) return ''

  const role = jobTitle?.trim() ? `, ${jobTitle.trim()}` : ''
  const employer = worksFor?.name?.trim() ? ` at ${worksFor.name.trim()}` : ''
  const location = homeLocation?.trim() ? `, based in ${homeLocation.trim()}` : ''

  return `This is the personal website of ${owner}${role}${employer}${location}.`
}

const languageSentence = (languages: LlmsTxtAuthor['languages']): string => {
  const spoken = (languages ?? []).flatMap(({ language, proficiency }) => {
    if (!language) return []

    const name = translate('en', `language.name.${language}`)

    return [
      proficiency
        ? `${name} (${translate('en', `language.proficiency.${proficiency}`).toLowerCase()})`
        : name,
    ]
  })

  return spoken.length > 0 ? `Languages: ${joinList(spoken)}.` : ''
}

const skillSentence = (skills: string[] = []): string => {
  const named = skills.flatMap((skill) => (skill?.trim() ? [skill.trim()] : []))

  return named.length > 0 ? `Works with: ${named.join(', ')}.` : ''
}

/**
 * The site's public `/llms.txt` (llmstxt.org): the H1 and summary, a few
 * paragraphs saying whose site this is and what it holds, then the link lists.
 */
export const renderLlmsTxt = (input: LlmsTxtInput): string => {
  const { author } = input
  const owner = author.name?.trim()

  const about = [
    authorSentence(author),
    'It combines a blog, grouped into the topics listed below, with an online resume.',
  ]
    .filter(Boolean)
    .join(' ')

  const resumeSentence = `The resume is available as a web page, as a PDF download, and can be checked for authenticity with the resume validator, which confirms that a resume file was issued by ${owner || 'the site owner'} and has not been altered.`

  const facts = [languageSentence(author.languages), skillSentence(author.skills)].filter(Boolean)

  const profiles = (author.profiles ?? []).flatMap(({ name, url }) =>
    url?.trim() ? [{ title: name?.trim() || url.trim(), url: url.trim() }] : [],
  )

  const resumeLinks: LlmsTxtLink[] = [
    ...(input.resumePageUrl
      ? [
          {
            title: 'Resume',
            url: input.resumePageUrl,
            description: 'work experience, skills and projects',
          },
        ]
      : []),
    {
      title: 'Latest Resume',
      url: input.latestResumeUrl,
      description: 'the newest resume document, viewable and downloadable as a PDF',
    },
    {
      title: 'Resume Validator',
      url: input.resumeValidateUrl,
      description: 'checks that a resume file is genuine and unaltered',
    },
  ]

  const contactLinks: LlmsTxtLink[] = input.contactUrl
    ? [
        {
          title: 'Legal Notice',
          url: input.contactUrl,
          description: 'contact details and publisher information',
        },
      ]
    : []

  return [
    `# ${input.siteName?.trim() || owner || 'Website'}`,
    '',
    ...(input.description?.trim()
      ? [`> ${input.description.replace(/\s+/g, ' ').trim()}`, '']
      : []),
    about,
    '',
    resumeSentence,
    '',
    ...facts.flatMap((fact) => [fact, '']),
    ...section('Pages', input.pages),
    ...section('Blog Posts', input.posts),
    ...section('Blog Topics', input.topics),
    ...section('Resume', resumeLinks),
    ...section('Profiles', profiles),
    ...section('Contact', contactLinks),
  ].join('\n')
}
