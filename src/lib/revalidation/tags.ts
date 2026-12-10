import { CollectionSlug } from '@/types/collections'
import { GlobalSlug } from '@/types/globals'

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
