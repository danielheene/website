import { Suspense, Fragment } from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'

import { cn } from 'tailwind-variants'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RESUME_PAGE_SLUG } from '@/collections/Pages/constants'
import { ArticleLayout, type ArticleLayoutProps } from '@/components/ArticleLayout'
import { Headline } from '@/components/Headline'
import { HeroMedia } from '@/components/HeroMedia'
import { PageFallback } from '@/components/PageFallback'
import { ResumeSectionsNav } from '@/components/ResumeSectionsNav'
import { RichText } from '@/components/RichText'
import { extractHeadings } from '@/lib/extractHeadings'
import {
  fetchResumeJobsCached,
  fetchResumeProjectsCached,
  fetchResumeSkillTagsCached,
} from '@/lib/fetchers'
import { fetchPageBySlug } from '@/lib/fetchers/fetchPageBySlug'
import { generateContentURL } from '@/lib/generateContentURL'
import { generateMeta } from '@/lib/generateMeta'
import { careerGraph, JsonLd, pageGraph } from '@/lib/jsonLd'
import { isEmptyValue } from '@/lib/lexical/isEmptyValue'
import { placeholderParams } from '@/lib/placeholderParams'
import { highlightRichText } from '@/lib/shiki/highlightRichText'
import { CollectionSlug } from '@/types/collections'
import { PAGE_LAYOUT } from '@/types/select-options'

export async function generateStaticParams() {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection: CollectionSlug.Pages,
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    where: {
      slug: {
        not_equals: 'home',
      },
    },
    select: {
      slug: true,
    },
  })

  if (docs.length === 0) {
    return placeholderParams('/[slug]')
  }

  return docs.map(({ slug }) => ({
    slug,
  }))
}

// app/(frontend)/page.tsx renders the home page through this route without a slug
type SlugPageProps = { params: Promise<{ slug?: string }> }

export default async function PageShell(props: PageProps<'/[slug]'>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Page {...props} />
    </Suspense>
  )
}

async function Page({ params }: SlugPageProps) {
  const { slug = 'home' } = await params
  const { isEnabled: draft } = await draftMode()

  const page = await fetchPageBySlug({ slug, draft })

  if (!page) notFound()

  const { title, layout, hero, richText, sections, sidebar } = page
  // SAFETY: the fetcher reduces localized fields to one language, which only changes the static
  // type; the stored sidebar blocks have the generated shape.
  const sidebarBlocks = sidebar as ArticleLayoutProps['sidebar']

  // Only the resume page gets the section navigation. Same extraction
  // `RenderBlocks` runs, so these ids match the rendered anchors.
  const resumeNavSections =
    layout === PAGE_LAYOUT.SECTIONS && slug === RESUME_PAGE_SLUG
      ? extractHeadings(sections ?? []).filter(({ kind }) => kind === 'section')
      : []

  const useCustomHeroContent = hero?.contentType === 'custom' && !isEmptyValue(hero.content)

  const highlightedHeroCode = useCustomHeroContent
    ? await highlightRichText(hero?.content)
    : undefined

  const siteUrl = process.env.SERVER_URL
  const isResume = slug === RESUME_PAGE_SLUG

  const [jobs, skillTags, projects] = isResume
    ? await Promise.all([
        fetchResumeJobsCached(),
        fetchResumeSkillTagsCached(),
        fetchResumeProjectsCached(),
      ])
    : [[], [], []]

  return (
    <Fragment>
      <JsonLd
        nodes={[
          ...pageGraph({
            siteUrl,
            slug,
            title,
            description: page.meta?.description,
            hero,
            createdAt: page.createdAt,
            updatedAt: page.updatedAt,
            isProfile: isResume,
          }),
          ...(isResume
            ? careerGraph({
                siteUrl,
                jobs,
                skillTags,
                projects,
              })
            : []),
        ]}
      />
      <HeroMedia
        align="center"
        // a hero holding only the title doesn't need the full first screen
        className={cn(['border-b-2 border-b-primary', !useCustomHeroContent && 'min-h-[66vh]'])}
        fallbackAlt={title || 'Hero Image'}
        slides={hero?.slides}
      >
        {useCustomHeroContent ? (
          <div className="container py-20">
            <Suspense fallback={<div className="h-24 animate-pulse rounded-lg bg-muted" />}>
              <RichText
                data={hero.content}
                enableProse={false}
                highlightedCode={highlightedHeroCode}
                eagerImages
                className={cn([
                  'textshadow-lg font-mono text-4xl leading-tight text-balance shadow-primary/75',
                  // the h1 matches the page title it replaces
                  '[&_h1]:text-5xl [&_h1]:leading-tight md:[&_h1]:text-6xl [&_h2]:text-5xl [&_h3]:text-4xl [&_h4]:text-3xl',
                  '[&_:is(h1,h2,h3,h4,p)+:is(h1,h2,h3,h4,p)]:mt-4',
                ])}
              />
            </Suspense>
          </div>
        ) : (
          title && (
            <div className="container py-20">
              <Headline
                variant="page-title"
                className="textshadow-lg text-center text-balance shadow-primary/75"
              >
                {title}
              </Headline>
            </div>
          )
        )}
      </HeroMedia>
      {layout === PAGE_LAYOUT.SECTIONS ? (
        <RenderBlocks blocks={sections ?? []} />
      ) : (
        <ArticleLayout
          content={richText}
          sidebar={sidebarBlocks}
          currentHref={generateContentURL({ collection: CollectionSlug.Pages, slug })}
        />
      )}

      {/*{draft && <LivePreviewListener />}*/}
      {resumeNavSections && <ResumeSectionsNav sections={resumeNavSections} />}
    </Fragment>
  )
}

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const { slug = 'home' } = await params
  const doc = await fetchPageBySlug({ slug })

  return generateMeta({
    doc,
    collection: CollectionSlug.Pages,
  })
}
