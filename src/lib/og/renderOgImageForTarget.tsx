import type { ReactElement } from 'react'

import { isString } from 'lodash-es'

import { RESUME_PAGE_SLUG } from '@/collections/Pages/constants'
import { fetchGlobalUserSettingsCached, fetchSiteSettingsCached } from '@/lib/fetchers'
import { fetchDocumentBySlug } from '@/lib/fetchers/fetchDocumentBySlug'
import { fetchPageBySlug } from '@/lib/fetchers/fetchPageBySlug'
import { fetchPostBySlug } from '@/lib/fetchers/fetchPostBySlug'
import { fetchTopicBySlug } from '@/lib/fetchers/fetchTopicBySlug'
import { isNonNullObject } from '@/lib/isNonNullObject'
import { resumeDocumentDescription } from '@/lib/resumeDocumentDescription'
import { RESUME_VALIDATE_SLUG } from '@/lib/routeIndex/buildRouteIndex'
import { CollectionSlug } from '@/types/collections'

import {
  BlogCard,
  PageCard,
  PostCard,
  ResumeCard,
  ResumeDocumentCard,
  ResumeValidateCard,
  TopicCard,
} from './cards'
import { OG_RESUME_VALIDATOR_SCREENSHOT_PATH } from './constants'
import type { OgTarget } from './ogTarget'
import { renderOgCard } from './renderOgImage'
import { resolveOgBackground } from './resolveOgBackground'

interface SiteDefaults {
  /** `SiteSettings.fallbackOgBackground`, the background when a document has none. */
  slides: unknown
  /** The site description, the fallback for documents without a meta description. */
  description: string | null | undefined
  name: string | null | undefined
  /** The owner's portrait (`GlobalUserSettings.portrait`), on the résumé page's card. */
  portrait: Portrait | null | undefined
  siteUrl: string
}

const absolute = (src: string) => new URL(src, process.env.SERVER_URL).href

interface UploadRelation {
  value: string | { url?: string | null }
}

/** The URL of a populated upload relation, absolute for the renderer; none for a bare id. */
const uploadUrl = (relation: UploadRelation | null | undefined): string | undefined => {
  const value = relation?.value

  if (!value || isString(value)) return undefined

  return value.url ? absolute(value.url) : undefined
}

interface Portrait {
  regular?: UploadRelation | null
  duotone?: UploadRelation | null
}

const portraitUrl = (portrait: Portrait | null | undefined): string | undefined =>
  uploadUrl(portrait?.regular) ?? uploadUrl(portrait?.duotone)

/**
 * The card for a target, or null when its document doesn't exist. Descriptions follow
 * `generateMeta`: the document's meta description, else the site's.
 */
const ogCard = async (target: OgTarget, site: SiteDefaults): Promise<ReactElement | null> => {
  const { siteUrl } = site

  if ('listing' in target)
    return (
      <BlogCard
        siteUrl={siteUrl}
        description={site.description}
        background={resolveOgBackground(site.slides)}
      />
    )

  const { collection, slug } = target

  if (collection === CollectionSlug.Pages) {
    const page = await fetchPageBySlug({ slug })

    if (!page) return null

    const props = {
      siteUrl,
      // The home page introduces the site's owner rather than repeating its title.
      title: slug === 'home' ? (site.name ?? page.title) : (page.title ?? 'Page'),
      description: page.meta?.description || site.description,
      background: resolveOgBackground(page.hero?.slides, site.slides),
    }

    return slug === RESUME_PAGE_SLUG ? (
      <ResumeCard {...props} portrait={portraitUrl(site.portrait)} />
    ) : (
      <PageCard {...props} />
    )
  }

  if (collection === CollectionSlug.BlogPosts) {
    const post = await fetchPostBySlug({ slug })

    if (!post) return null

    // Topics are a polymorphic relation; only populated entries carry a title.
    // The first is the primary one, as on the post page.
    const topics = (post.topics ?? [])
      .flatMap(({ value }) => (isNonNullObject(value) && value?.title ? [value.title] : []))
      .map((title, index) => ({
        title,
        primary: index === 0,
      }))

    return (
      <PostCard
        siteUrl={siteUrl}
        title={post.title ?? 'Blog post'}
        description={post.meta?.description || site.description}
        topics={topics}
        background={resolveOgBackground(post.hero?.slides, site.slides)}
      />
    )
  }

  if (collection === CollectionSlug.BlogTopics) {
    const topic = await fetchTopicBySlug(slug)

    if (!topic) return null

    return (
      <TopicCard
        siteUrl={siteUrl}
        title={topic.title}
        description={topic.meta?.description || site.description}
        background={resolveOgBackground(topic.hero?.slides, site.slides)}
      />
    )
  }

  // `/resume/validate` shares the documents' route but is the checksum validator.
  if (slug === RESUME_VALIDATE_SLUG)
    return (
      <ResumeValidateCard
        siteUrl={siteUrl}
        title="Validate a resume"
        description="Check a resume PDF you received against every version I have published."
        background={resolveOgBackground(site.slides)}
        screenshot={absolute(OG_RESUME_VALIDATOR_SCREENSHOT_PATH)}
      />
    )

  const resume = await fetchDocumentBySlug({ slug })

  if (!resume) return null

  // Resume documents have no hero, so they always use the site default.
  return (
    <ResumeDocumentCard
      siteUrl={siteUrl}
      title={resume.title ?? 'Resume'}
      description={resumeDocumentDescription(resume.createdAt, site.name)}
      background={resolveOgBackground(site.slides)}
      page={uploadUrl(resume.thumbnails_en?.[0])}
    />
  )
}

/** Renders the Open Graph image for a target, or null when it doesn't exist. */
export const renderOgImageForTarget = async (target: OgTarget) => {
  const [{ fallbackOgBackground, description }, { name, portrait }] = await Promise.all([
    fetchSiteSettingsCached(),
    fetchGlobalUserSettingsCached(),
  ])

  const card = await ogCard(target, {
    slides: fallbackOgBackground,
    description,
    name,
    portrait,
    siteUrl: process.env.SERVER_URL.replace(/\/$/, ''),
  })

  return card ? renderOgCard(card) : null
}
