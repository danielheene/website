import type { MigrateUpArgs } from '@payloadcms/db-mongodb'

import { paragraph, root, text } from '@/lib/seed/lexical'
import { CollectionSlug } from '@/types/collections'
import { GlobalSlug } from '@/types/globals'
import type { Topic } from '@/types/payload'

import { CUSTOMERS } from './customers'
import { GLOBAL_USER_SETTINGS, PDF_GENERATOR_SETTINGS, SITE_SETTINGS } from './globals'
import { JOBS } from './jobs'
import { PROJECTS } from './projects'
import { SKILLS } from './skills'
import { SKILL_TAGS } from './skillTags'
import { TOPICS } from './topics'

export type Migration = Pick<MigrateUpArgs, 'payload' | 'req'>

// migrations build everything at once: no cache to clear, and no résumé PDF of half the data
const CONTEXT = {
  skipRevalidate: true,
  skipGenerateResumeDocumentHook: true,
}

const PUBLISHED = {
  _status: 'published' as const,
}

/** The skill tags' ids by slug; the tags come from an earlier migration. */
const findTagIds = async ({ payload, req }: Migration): Promise<Map<string, string>> => {
  const { docs } = await payload.find({
    collection: CollectionSlug.ResumeSkillTags,
    depth: 0,
    limit: 0,
    pagination: false,
    req,
  })

  return new Map(docs.map(({ slug, id }) => [slug, String(id)]))
}

const tagRelations = (slugs: string[], tagIds: Map<string, string>) =>
  slugs.map((slug) => {
    const id = tagIds.get(slug)

    if (!id) throw new Error(`Unknown skill tag "${slug}" in a fixture`)

    return {
      relationTo: CollectionSlug.ResumeSkillTags,
      value: id,
    }
  })

export const fillSettingsGlobals = async ({ payload, req }: Migration): Promise<void> => {
  await payload.updateGlobal({
    slug: GlobalSlug.SiteSettings,
    context: CONTEXT,
    data: SITE_SETTINGS,
    req,
  })
  await payload.updateGlobal({
    slug: GlobalSlug.GlobalUserSettings,
    context: CONTEXT,
    data: GLOBAL_USER_SETTINGS,
    req,
  })
  await payload.updateGlobal({
    slug: GlobalSlug.PDFGeneratorSettings,
    context: CONTEXT,
    data: PDF_GENERATOR_SETTINGS,
    req,
  })

  payload.logger.info('[SUCCESS] filled the settings globals')
}

export const createSkillTags = async ({ payload, req }: Migration): Promise<void> => {
  for (const tag of SKILL_TAGS) {
    await payload.create({
      collection: CollectionSlug.ResumeSkillTags,
      context: CONTEXT,
      data: { ...tag, ...PUBLISHED },
      draft: false,
      req,
    })
  }

  payload.logger.info(`[SUCCESS] created ${SKILL_TAGS.length} skill tags`)
}

export const createSkills = async (migration: Migration): Promise<void> => {
  const { payload, req } = migration
  const tagIds = await findTagIds(migration)

  for (const { skillTags, ...skill } of SKILLS) {
    await payload.create({
      collection: CollectionSlug.ResumeSkills,
      context: CONTEXT,
      data: { ...skill, skillTags: tagRelations(skillTags, tagIds), ...PUBLISHED },
      draft: false,
      req,
    })
  }

  payload.logger.info(`[SUCCESS] created ${SKILLS.length} skills`)
}

export const createJobs = async (migration: Migration): Promise<void> => {
  const { payload, req } = migration
  const tagIds = await findTagIds(migration)

  for (const { skillTags, ...job } of JOBS) {
    await payload.create({
      collection: CollectionSlug.ResumeJobs,
      context: CONTEXT,
      data: { ...job, skillTags: tagRelations(skillTags, tagIds), ...PUBLISHED },
      draft: false,
      req,
    })
  }

  payload.logger.info(`[SUCCESS] created ${JOBS.length} jobs`)
}

export const createProjects = async ({ payload, req }: Migration): Promise<void> => {
  for (const project of PROJECTS) {
    await payload.create({
      collection: CollectionSlug.ResumeProjects,
      context: CONTEXT,
      data: { ...project, ...PUBLISHED },
      draft: false,
      req,
    })
  }

  payload.logger.info(`[SUCCESS] created ${PROJECTS.length} projects`)
}

export const createCustomers = async ({ payload, req }: Migration): Promise<void> => {
  // in order: the collection is orderable and the marquee shows them as created
  for (const customer of CUSTOMERS) {
    await payload.create({
      collection: CollectionSlug.ResumeCustomers,
      context: CONTEXT,
      data: { ...customer, ...PUBLISHED },
      draft: false,
      req,
    })
  }

  payload.logger.info(`[SUCCESS] created ${CUSTOMERS.length} customers`)
}

export const createTopics = async ({ payload, req }: Migration): Promise<void> => {
  for (const { description, ...topic } of TOPICS) {
    await payload.create({
      collection: CollectionSlug.BlogTopics,
      context: CONTEXT,
      data: {
        ...topic, // SAFETY: the seed builders emit valid Lexical nodes, typed loosely
        content: root([paragraph([text(description)])]) as Topic['content'],
        ...PUBLISHED,
      },
      draft: false,
      req,
    })
  }

  payload.logger.info(`[SUCCESS] created ${TOPICS.length} topics`)
}
