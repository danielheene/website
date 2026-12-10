import type {
  ResumeCustomerData,
  ResumeJobData,
  ResumeProjectData,
  ResumeSkillData,
  ResumeSkillTagData,
  Topic,
} from '@/types/payload'

/** A skill tag relation by slug; the migration resolves it to the created tag's id. */
type WithTagSlugs<T> = Omit<T, 'skillTags'> & { skillTags: string[] }

export type SkillTagFixture = Pick<ResumeSkillTagData, 'title' | 'slug' | 'icon' | 'type'>

export type SkillFixture = WithTagSlugs<Pick<ResumeSkillData, 'type' | 'content' | 'skillTags'>>

export type JobFixture = WithTagSlugs<
  Pick<ResumeJobData, 'title' | 'employer' | 'startDate' | 'endDate' | 'tasks' | 'skillTags'>
>

export type ProjectFixture = Pick<ResumeProjectData, 'title' | 'scope' | 'description'>

export type CustomerFixture = Pick<ResumeCustomerData, 'title' | 'slug' | 'svg'>

export type TopicFixture = Pick<Topic, 'title' | 'slug' | 'featured'> & {
  description: string
}
