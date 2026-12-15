import { randomBytes } from 'node:crypto'

import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { z } from 'zod'

import { BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'

/**
 * The `links` field of posts and pages became the `sidebar` blocks field: a non-empty `links`
 * moves into one Links block titled "Links" (the heading the sidebar showed so far), in the
 * documents and in their versions. Raw documents, because the local API reads a stored value
 * through the new field config. Documents without `links` (a fresh database) are left alone.
 */

const COLLECTIONS = [CollectionSlug.Pages, CollectionSlug.BlogPosts] as const

const LINKS_TITLE = 'Links'

const fieldsSchema = z.looseObject({
  links: z.array(z.unknown()).nullish(),
  sidebar: z
    .array(z.looseObject({ blockType: z.string(), links: z.unknown().optional() }))
    .nullish(),
})

const docSchema = z.looseObject({ _id: z.unknown() }).and(fieldsSchema)

const versionDocSchema = z.looseObject({ _id: z.unknown(), version: fieldsSchema.optional() })

type Fields = z.infer<typeof fieldsSchema>

/** Payload stores the id of a block row as an ObjectId-shaped hex string. */
const rowId = () => randomBytes(12).toString('hex')

/** The update that moves `links` (at `prefix`) into the sidebar, or none when there is no `links`. */
const upUpdate = (fields: Fields | undefined, prefix: string) => {
  if (!fields || !('links' in fields)) return null

  const links = fields.links ?? []

  return {
    $unset: { [`${prefix}links`]: '' },
    ...(links.length > 0 && {
      $set: {
        [`${prefix}sidebar`]: [
          ...(fields.sidebar ?? []),
          { id: rowId(), blockType: BlockSlug.SidebarLinks, title: LINKS_TITLE, links },
        ],
      },
    }),
  }
}

/** Back to `links`: the Links blocks' links in order; nav menu blocks and titles are dropped. */
const downUpdate = (fields: Fields | undefined, prefix: string) => {
  if (!fields || !('sidebar' in fields)) return null

  const links = (fields.sidebar ?? []).flatMap((block) =>
    block.blockType === BlockSlug.SidebarLinks && Array.isArray(block.links) ? block.links : [],
  )

  return {
    $unset: { [`${prefix}sidebar`]: '' },
    ...(links.length > 0 && { $set: { [`${prefix}links`]: links } }),
  }
}

const migrate = async (
  { payload, session }: MigrateUpArgs | MigrateDownArgs,
  toUpdate: typeof upUpdate,
) => {
  for (const slug of COLLECTIONS) {
    const docs = payload.db.collections[slug].collection
    const versions = payload.db.versions[slug].collection

    for (const raw of await docs.find({}, { session }).toArray()) {
      const doc = docSchema.safeParse(raw)
      const update = doc.success ? toUpdate(doc.data, '') : null

      if (update) await docs.updateOne({ _id: raw._id }, update, { session })
    }

    for (const raw of await versions.find({}, { session }).toArray()) {
      const doc = versionDocSchema.safeParse(raw)
      const update = doc.success ? toUpdate(doc.data.version, 'version.') : null

      if (update) await versions.updateOne({ _id: raw._id }, update, { session })
    }
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await migrate(args, upUpdate)

  args.payload.logger.info('[migration] post and page links moved into sidebar Links blocks')
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await migrate(args, downUpdate)
}
