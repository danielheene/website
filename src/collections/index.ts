import type { CollectionSlug } from 'payload'

import { BlogPosts } from '@/collections/BlogPosts'
import { BlogTopics } from '@/collections/BlogTopics'
import { MediaAudios } from '@/collections/MediaAudios'
import { MediaFiles } from '@/collections/MediaFiles'
import { MediaImages } from '@/collections/MediaImages'
import { MediaVideos } from '@/collections/MediaVideos'
import { NavMenus } from '@/collections/NavMenus'
import { Pages } from '@/collections/Pages'
import { ResumeCustomers } from '@/collections/ResumeCustomers'
import { ResumeDocuments } from '@/collections/ResumeDocuments'
import { ResumeJobs } from '@/collections/ResumeJobs'
import { ResumeProjects } from '@/collections/ResumeProjects'
import { ResumeSkills } from '@/collections/ResumeSkills'
import { ResumeSkillTags } from '@/collections/ResumeSkillTags'
import { Users } from '@/collections/Users'

// the admin nav lists each group's collections in this order
export const COLLECTIONS = [
  BlogPosts,
  BlogTopics,
  Pages,
  Users,
  NavMenus,

  /* Media Upload Collections */
  MediaImages,
  MediaVideos,
  MediaAudios,
  MediaFiles,

  /* Resume Collections */
  ResumeJobs,
  ResumeSkills,
  ResumeSkillTags,
  ResumeCustomers,
  ResumeProjects,
  ResumeDocuments,
]

// SAFETY: CollectionSlug lists the slugs of exactly these collections
export const COLLECTION_SLUGS = COLLECTIONS.map((c) => c.slug as CollectionSlug)
