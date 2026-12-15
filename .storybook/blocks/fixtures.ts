import { z } from 'zod'

import type { CustomerLogo } from '@/blocks/ResumeCustomersBlock/Renderer/View'
import type { SkillChartTag } from '@/blocks/ResumeExperienceBlock/Renderer/SkillChart'
import type { TrendingBlogPost } from '@/lib/fetchers/fetchTrendingBlogPosts'
import { heading, IS_BOLD, IS_CODE, list, paragraph, text } from '@/lib/seed/lexical'
import type {
  BlogPostData,
  MediaFile,
  MediaImage,
  ResumeSkillTagData,
  RichTextBlock,
} from '@/types/payload'

import beachLine from '../assets/hero-samples/beach-line.webp'
import codeScreen from '../assets/hero-samples/code-screen.webp'
import deskSetup from '../assets/hero-samples/desk-setup.webp'
import forestRays from '../assets/hero-samples/forest-rays.webp'
import laptopTable from '../assets/hero-samples/laptop-table.webp'
import mistyForest from '../assets/hero-samples/misty-forest.webp'
import whiteCorridor from '../assets/hero-samples/white-corridor.webp'
import circleLogo from '../assets/logos/circle.svg'
import hexagonLogo from '../assets/logos/hexagon.svg'
import ringLogo from '../assets/logos/ring.svg'
import squaresLogo from '../assets/logos/squares.svg'
import triangleLogo from '../assets/logos/triangle.svg'
import wavesLogo from '../assets/logos/waves.svg'
import resumePage from '../assets/resume-page.svg'

/** Shared data of the block stories: local images and logos, never a real service. */

const TIMESTAMP = '2026-11-02T09:30:00.000Z'

export const SAMPLE_IMAGES = {
  beachLine: { url: beachLine.src, width: 1600, height: 1067 },
  codeScreen: { url: codeScreen.src, width: 1600, height: 1068 },
  deskSetup: { url: deskSetup.src, width: 1600, height: 1099 },
  forestRays: { url: forestRays.src, width: 1600, height: 1067 },
  laptopTable: { url: laptopTable.src, width: 1600, height: 1068 },
  mistyForest: { url: mistyForest.src, width: 1600, height: 1067 },
  whiteCorridor: { url: whiteCorridor.src, width: 1600, height: 1068 },
} as const

export type SampleImage = (typeof SAMPLE_IMAGES)[keyof typeof SAMPLE_IMAGES]

export const mediaImage = (id: string, image: SampleImage, alt: string): MediaImage => ({
  id,
  alt,
  url: image.url,
  width: image.width,
  height: image.height,
  mimeType: 'image/webp',
  filename: `${id}.webp`,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
})

/** A mock first page of a résumé, A4. */
// the Next image plugin types SVG imports as `any`
export const RESUME_PAGE_SVG = z.object({ src: z.string() }).parse(resumePage)

/** A résumé page as its PDF preview renders it: A4, portrait. */
export const RESUME_PAGE_IMAGE: MediaImage = {
  id: 'resume-page',
  alt: 'First page of the résumé',
  url: RESUME_PAGE_SVG.src,
  width: 595,
  height: 842,
  mimeType: 'image/svg+xml',
  filename: 'resume-page.svg',
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
}

export const resumeFile = (language: 'en' | 'de'): MediaFile => ({
  id: `resume-${language}`,
  url: `/resume/resume-${language}.pdf`,
  filename: `daniel-heene-resume-${language}.pdf`,
  mimeType: 'application/pdf',
  filesize: 184_320,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
})

/** A rich-text value as Payload types it, built with the seed's node builders. */
export type RichTextValue = NonNullable<RichTextBlock['content']>

export const root = (children: RichTextValue['root']['children']): RichTextValue => ({
  root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children },
})

export const richText = (...paragraphs: string[]) =>
  root(paragraphs.map((value) => paragraph(value)))

export const CAPTION = richText(
  'Frontend engineer with a soft spot for content systems: I build the parts of a product people read, click and come back to.',
)

export const HIGHLIGHT_CONTENT = root([
  list(
    [
      'One Payload record per fact: the site, both PDF languages and the structured data read it.',
      'PDFs render in a worker container, never inside a save.',
      'Every host a visitor contacts is self-hosted, except the CDN.',
    ],
    'bullet',
  ),
])

export const HIGHLIGHT_RICH_CONTENT = root([
  heading('Inside a highlight box', 'h3'),
  paragraph([
    text('It holds its own rich text: '),
    text('formatting', IS_BOLD),
    text(', '),
    text('inline code', IS_CODE),
    text(' and lists.'),
  ]),
  list(['Lists', 'work', 'too'], 'check'),
])

const blogPost = (slug: string, title: string, image: SampleImage, alt: string): BlogPostData => ({
  id: slug,
  slug,
  title,
  hero: {
    slides: [
      {
        slideType: 'image',
        media: { relationTo: 'images', value: mediaImage(`${slug}-hero`, image, alt) },
      },
    ],
  },
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
})

const TRENDING: [slug: string, title: string, image: SampleImage, alt: string][] = [
  [
    'caching-every-route',
    'Caching every route with Cache Components',
    SAMPLE_IMAGES.codeScreen,
    'Code on a monitor',
  ],
  [
    'a-resume-engine',
    'A résumé engine disguised as a personal site',
    SAMPLE_IMAGES.deskSetup,
    'A desk with a laptop and a lamp',
  ],
  ['self-hosting-the-icons', 'Self-hosting the icons', SAMPLE_IMAGES.laptopTable, 'A laptop'],
  [
    'checksums-for-pdfs',
    'Checksums for every PDF I send',
    SAMPLE_IMAGES.whiteCorridor,
    'A white corridor',
  ],
]

export const TRENDING_POSTS: TrendingBlogPost[] = TRENDING.map(
  ([slug, title, image, alt], index) => ({
    slug,
    views: 120 - index * 20,
    post: blogPost(slug, title, image, alt),
  }),
)

const LOGOS: [id: string, title: string, logo: { src: string }][] = [
  ['circle', 'Circle Labs', circleLogo],
  ['triangle', 'Triangle & Co.', triangleLogo],
  ['squares', 'Four Squares', squaresLogo],
  ['hexagon', 'Hexagon Systems', hexagonLogo],
  ['waves', 'Wave Media', wavesLogo],
  ['ring', 'Ring Studio', ringLogo],
]

export const CUSTOMER_LOGOS: CustomerLogo[] = LOGOS.map(([id, title, logo]) => ({
  id,
  title,
  src: logo.src,
}))

const skillTag = (
  title: string,
  interval: number,
  type: ResumeSkillTagData['type'],
): SkillChartTag & Pick<ResumeSkillTagData, 'createdAt' | 'updatedAt'> => {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return { id: slug, slug, title, interval, type, createdAt: TIMESTAMP, updatedAt: TIMESTAMP }
}

export const SKILL_TAGS = [
  skillTag('TypeScript', 96, 'programmingLanguages'),
  skillTag('JavaScript', 156, 'programmingLanguages'),
  skillTag('PHP', 60, 'programmingLanguages'),
  skillTag('React', 108, 'frameworksAndLibraries'),
  skillTag('Next.js', 72, 'frameworksAndLibraries'),
  skillTag('Vue', 30, 'frameworksAndLibraries'),
  skillTag('Docker', 84, 'toolingAndPlatforms'),
  skillTag('GitHub Actions', 48, 'toolingAndPlatforms'),
]

export const skillTagRelations = (...titles: string[]) =>
  SKILL_TAGS.flatMap((value) =>
    titles.includes(value.title) ? [{ relationTo: 'resume-skill-tags' as const, value }] : [],
  )
