import { FEATURED_TOPICS_TAG } from '@/lib/blog/featuredTopics'
import { CollectionSlug } from '@/types/collections'
import { GlobalSlug } from '@/types/globals'

export type ContentCollection =
  | CollectionSlug['Pages']
  | CollectionSlug['BlogPosts']
  | CollectionSlug['BlogTopics']

/**
 * Pages, posts, topics and menus cache each other populated: link fields reach all three content
 * collections, menus link pages, posts and topics. A change to any of them clears every tag.
 */
export const CONTENT_TAGS: string[] = [
  CollectionSlug.Pages,
  CollectionSlug.BlogPosts,
  CollectionSlug.BlogTopics,
  CollectionSlug.NavMenus,
]

/** Topics also feed the featured-topics navigation. */
export const contentTags = (collection: ContentCollection): string[] =>
  collection === CollectionSlug.BlogTopics ? [...CONTENT_TAGS, FEATURED_TOPICS_TAG] : CONTENT_TAGS

/** The résumé collections populate each other (jobs and projects list skills, skills carry tags). */
export const RESUME_TAGS: string[] = [
  CollectionSlug.ResumeJobs,
  CollectionSlug.ResumeProjects,
  CollectionSlug.ResumeCustomers,
  CollectionSlug.ResumeSkills,
  CollectionSlug.ResumeSkillTags,
]

/** Everything that caches media populated (url, alt, credits). */
export const MEDIA_USAGE_TAGS: string[] = [
  ...CONTENT_TAGS,
  ...RESUME_TAGS,
  GlobalSlug.GlobalUserSettings,
  GlobalSlug.SiteSettings,
]
