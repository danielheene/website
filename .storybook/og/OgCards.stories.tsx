import type { ReactElement } from 'react'

import { expect } from 'storybook/test'
import { z } from 'zod'

import {
  BlogCard,
  PageCard,
  PostCard,
  ResumeCard,
  ResumeDocumentCard,
  ResumeValidateCard,
  TopicCard,
} from '@/lib/og/cards'
import {
  OG_BACKGROUND_FALLBACK_PATH,
  OG_RESUME_VALIDATOR_SCREENSHOT_PATH,
} from '@/lib/og/constants'

import codeScreen from '../assets/hero-samples/code-screen.webp'
import deskSetup from '../assets/hero-samples/desk-setup.webp'
import forestRays from '../assets/hero-samples/forest-rays.webp'
import mistyForest from '../assets/hero-samples/misty-forest.webp'
import whiteCorridor from '../assets/hero-samples/white-corridor.webp'
import { RESUME_PAGE_SVG } from '../blocks/fixtures'
import preview from '../preview'
import { absoluteUrl, renderCardToUrl } from './renderCard'

const LOADER_RESULT = z.object({ src: z.string() })

const SITE_URL = 'https://example.com'

const DESCRIPTION =
  'Notes on building a personal site with Next.js and Payload, and running it on my own servers.'

/**
 * The Open Graph images of `/api/og-image` (`src/lib/og/cards`), rendered by the same Takumi
 * engine the route uses, in its WebAssembly build: 1200 × 630, shown here as PNG instead of the
 * route's JPEG.
 */
const meta = preview.meta({
  title: 'OG Cards',
  parameters: {
    layout: 'centered',
  },
  render: (_args, { loaded }) => (
    // oxlint-disable-next-line nextjs/no-img-element -- an object URL of the rendered PNG, not an optimizable asset
    <img
      src={LOADER_RESULT.parse(loaded).src}
      alt="Rendered Open Graph card"
      width={1200}
      height={630}
      className="h-auto w-[min(1200px,90vw)] shadow-lg"
    />
  ),
})

const loadCard = (card: () => ReactElement) => [
  async () => ({ src: await renderCardToUrl(card()) }),
]

const expectRendered = async ({
  canvas,
}: {
  canvas: { getByRole: (role: 'img') => HTMLElement }
}) => {
  const image = canvas.getByRole('img')

  await expect(image.getAttribute('src')).toMatch(/^blob:/)
}

/** A page: title, meta description and the first hero slide in duotone. */
export const Page = meta.story({
  loaders: loadCard(() => (
    <PageCard
      siteUrl={SITE_URL}
      title="Uses"
      description="The hardware, software and services I work with every day."
      background={absoluteUrl(deskSetup.src)}
    />
  )),
  play: expectRendered,
})

/** The home page shows the owner's name, over the site's fallback background. */
export const Home = meta.story({
  loaders: loadCard(() => (
    <PageCard
      siteUrl={SITE_URL}
      title="Jane Doe"
      description={DESCRIPTION}
      background={absoluteUrl(OG_BACKGROUND_FALLBACK_PATH)}
    />
  )),
  play: expectRendered,
})

/** A blog post: its topics as badges, the primary one filled. */
export const Post = meta.story({
  loaders: loadCard(() => (
    <PostCard
      siteUrl={SITE_URL}
      title="Caching every route with Cache Components"
      description="How the site prerenders a shell for every page and fills it from tagged caches."
      topics={[{ title: 'Next.js', primary: true }, { title: 'Caching' }, { title: 'Payload' }]}
      background={absoluteUrl(codeScreen.src)}
    />
  )),
  play: expectRendered,
})

/** A long title steps down a size so it still fits in three lines. */
export const PostLongTitle = meta.story({
  name: 'Post, long title',
  loaders: loadCard(() => (
    <PostCard
      siteUrl={SITE_URL}
      title="A résumé engine disguised as a personal site: one set of records, two languages, every PDF checksummed"
      topics={[{ title: 'Resume', primary: true }]}
      background={absoluteUrl(whiteCorridor.src)}
    />
  )),
  play: expectRendered,
})

/** A blog topic: "Blog" above the topic. */
export const Topic = meta.story({
  loaders: loadCard(() => (
    <TopicCard
      siteUrl={SITE_URL}
      title="Self-hosting"
      description="Running every service of this site on my own servers in Germany."
      background={absoluteUrl(mistyForest.src)}
    />
  )),
  play: expectRendered,
})

/** The blog listing. */
export const Blog = meta.story({
  loaders: loadCard(() => (
    <BlogCard
      siteUrl={SITE_URL}
      description={DESCRIPTION}
      background={absoluteUrl(OG_BACKGROUND_FALLBACK_PATH)}
    />
  )),
  play: expectRendered,
})

/** `/resume`: the page's hero behind, the owner's portrait on the right. */
export const Resume = meta.story({
  loaders: loadCard(() => (
    <ResumeCard
      siteUrl={SITE_URL}
      title="Resume"
      description="Twelve years of building the web, most of them on content-heavy sites."
      background={absoluteUrl(forestRays.src)}
      portrait={absoluteUrl(deskSetup.src)}
    />
  )),
  play: expectRendered,
})

/** `/resume/<document>`: the document's first page, right-aligned and tilted. */
export const ResumeDocument = meta.story({
  name: 'Resume document',
  loaders: loadCard(() => (
    <ResumeDocumentCard
      siteUrl={SITE_URL}
      title="Resume, November 2026"
      description="Jane Doe's resume, generated on 2 November 2026."
      background={absoluteUrl(OG_BACKGROUND_FALLBACK_PATH)}
      page={absoluteUrl(RESUME_PAGE_SVG.src)}
    />
  )),
  play: expectRendered,
})

/** `/resume/validate`: a screenshot of the checksum validator. */
export const ResumeValidate = meta.story({
  name: 'Resume validator',
  loaders: loadCard(() => (
    <ResumeValidateCard
      siteUrl={SITE_URL}
      title="Validate a resume"
      description="Check a resume PDF you received against every version I have published."
      background={absoluteUrl(OG_BACKGROUND_FALLBACK_PATH)}
      screenshot={absoluteUrl(OG_RESUME_VALIDATOR_SCREENSHOT_PATH)}
    />
  )),
  play: expectRendered,
})
