import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { z } from 'zod'

import { BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'
import { QueueSlug, TaskSlug } from '@/types/jobs-queue'

/**
 * The About Me block's caption became bilingual (`bilingualCaption`): `{ root }` turns into
 * `{ en: { root }, de: null }`, in the pages and in their versions, and the published pages queue
 * the auto-translate task to fill German. Raw documents, because the local API reads a stored
 * value through the new field config. Already bilingual captions (a fresh database, whose fixture
 * has both languages) are left alone.
 */

const editorStateSchema = z.looseObject({ root: z.looseObject({}) })
const bilingualSchema = z.looseObject({ en: z.unknown(), de: z.unknown() })

const sectionsSchema = z.array(
  z.looseObject({ blockType: z.string().optional(), caption: z.unknown().optional() }),
)

const pageDocSchema = z.looseObject({ _id: z.unknown(), sections: sectionsSchema.optional() })

const versionDocSchema = z.looseObject({
  _id: z.unknown(),
  version: z.looseObject({ sections: sectionsSchema.optional() }).optional(),
})

type Sections = z.infer<typeof sectionsSchema>

/** The About Me sections whose caption still has the single-language shape, with that caption. */
const singleLanguageCaptions = (sections: Sections = []) =>
  sections.flatMap(({ blockType, caption }, index) => {
    const editorState = editorStateSchema.safeParse(caption)

    return blockType === BlockSlug.ResumeAboutMe && editorState.success
      ? [{ index, caption: editorState.data }]
      : []
  })

/** The About Me sections whose caption is already bilingual, with its English side. */
const bilingualCaptions = (sections: Sections = []) =>
  sections.flatMap(({ blockType, caption }, index) => {
    const bilingual = bilingualSchema.safeParse(caption)

    return blockType === BlockSlug.ResumeAboutMe && bilingual.success
      ? [{ index, en: bilingual.data.en ?? null }]
      : []
  })

export async function up({ payload, req, session }: MigrateUpArgs): Promise<void> {
  const pages = payload.db.collections[CollectionSlug.Pages].collection
  const versions = payload.db.versions[CollectionSlug.Pages].collection

  for (const raw of await pages.find({}, { session }).toArray()) {
    const doc = pageDocSchema.safeParse(raw)

    if (!doc.success) continue

    const captions = singleLanguageCaptions(doc.data.sections)

    if (captions.length === 0) continue

    await pages.updateOne(
      { _id: raw._id },
      {
        $set: Object.fromEntries(
          captions.map(({ index, caption }) => [
            `sections.${index}.caption`,
            { en: caption, de: null },
          ]),
        ),
      },
      { session },
    )

    for (const { index, caption } of captions) {
      await payload.jobs.queue({
        task: TaskSlug.AutoTranslateBilingualField,
        queue: QueueSlug.HookHandler,
        input: {
          mode: 'auto',
          collectionSlug: CollectionSlug.Pages,
          docId: String(raw._id),
          path: `sections.${index}.caption`,
          sourceLanguage: 'en',
          targetLanguage: 'de',
          sourceValue: caption,
        },
        req,
      })
    }

    payload.logger.info(
      `[migration] About Me caption of page ${String(raw._id)} is bilingual; German queued for translation`,
    )
  }

  for (const raw of await versions.find({}, { session }).toArray()) {
    const doc = versionDocSchema.safeParse(raw)

    if (!doc.success) continue

    const captions = singleLanguageCaptions(doc.data.version?.sections)

    if (captions.length === 0) continue

    await versions.updateOne(
      { _id: raw._id },
      {
        $set: Object.fromEntries(
          captions.map(({ index, caption }) => [
            `version.sections.${index}.caption`,
            { en: caption, de: null },
          ]),
        ),
      },
      { session },
    )
  }
}

/** Back to the single-language shape, keeping the English side. */
export async function down({ payload, session }: MigrateDownArgs): Promise<void> {
  const pages = payload.db.collections[CollectionSlug.Pages].collection
  const versions = payload.db.versions[CollectionSlug.Pages].collection

  for (const raw of await pages.find({}, { session }).toArray()) {
    const doc = pageDocSchema.safeParse(raw)
    const captions = doc.success ? bilingualCaptions(doc.data.sections) : []

    if (captions.length === 0) continue

    await pages.updateOne(
      { _id: raw._id },
      {
        $set: Object.fromEntries(
          captions.map(({ index, en }) => [`sections.${index}.caption`, en]),
        ),
      },
      { session },
    )
  }

  for (const raw of await versions.find({}, { session }).toArray()) {
    const doc = versionDocSchema.safeParse(raw)
    const captions = doc.success ? bilingualCaptions(doc.data.version?.sections) : []

    if (captions.length === 0) continue

    await versions.updateOne(
      { _id: raw._id },
      {
        $set: Object.fromEntries(
          captions.map(({ index, en }) => [`version.sections.${index}.caption`, en]),
        ),
      },
      { session },
    )
  }
}
