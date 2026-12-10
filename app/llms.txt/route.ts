import { connection } from 'next/server'
import config from '@payload-config'
import { getPayload } from 'payload'

import { RESUME_PAGE_SLUG } from '@/collections/Pages/constants'
import {
  fetchGlobalUserSettingsCached,
  fetchResumeSkillTagsCached,
  fetchSiteSettingsCached,
} from '@/lib/fetchers'
import { generateContentURL } from '@/lib/generateContentURL'
import { type LlmsTxtLink, renderLlmsTxt } from '@/lib/llmsTxt/renderLlmsTxt'
import { LATEST_RESUME_PATH, RESUME_VALIDATE_PATH } from '@/lib/routeIndex/buildRouteIndex'
import { CollectionSlug } from '@/types/collections'

type ListedCollection =
  | typeof CollectionSlug.Pages
  | typeof CollectionSlug.BlogPosts
  | typeof CollectionSlug.BlogTopics

type ListedEntry = LlmsTxtLink & {
  slug: string
}

const LEGAL_NOTICE_SLUG = 'legal-notice'

const getPublishedEntries = async (collection: ListedCollection): Promise<ListedEntry[]> => {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection,
    limit: 10000,
    pagination: false,
    draft: false,
    overrideAccess: false,
    where: {},
    select: {
      title: true,
      slug: true,
      meta: true,
    },
    sort: '-updatedAt',
  })

  return docs.map((doc) => ({
    slug: doc.slug,
    title: doc.title,
    url: generateContentURL({
      collection,
      slug: doc.slug,
    }),
    description: doc.meta?.description,
  }))
}

export async function GET() {
  await connection()

  const [{ general }, user, skillTags, pages, posts, topics] = await Promise.all([
    fetchSiteSettingsCached(),
    fetchGlobalUserSettingsCached(),
    fetchResumeSkillTagsCached(),
    getPublishedEntries(CollectionSlug.Pages),
    getPublishedEntries(CollectionSlug.BlogPosts),
    getPublishedEntries(CollectionSlug.BlogTopics),
  ])

  const resumePage = pages.find(({ slug }) => slug === RESUME_PAGE_SLUG)
  const legalNotice = pages.find(({ slug }) => slug === LEGAL_NOTICE_SLUG)

  const body = renderLlmsTxt({
    siteName: general.siteName,
    description: general.description,
    author: {
      name: user.name,
      jobTitle: user.jobTitle,
      homeLocation: user.homeLocation,
      worksFor: user.worksFor,
      languages: user.languages,
      profiles: user.sameAs,
      skills: skillTags.map(({ title }) => title),
    },
    resumePageUrl: resumePage?.url,
    latestResumeUrl: generateContentURL({
      path: LATEST_RESUME_PATH,
    }),
    resumeValidateUrl: generateContentURL({
      path: RESUME_VALIDATE_PATH,
    }),
    contactUrl: legalNotice?.url,
    pages,
    posts,
    topics,
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
