import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { z } from 'zod'

import { GlobalSlug } from '@/types/globals'

/**
 * Site Settings lost its `general` group and its `header` tab (navigation moved to the NavMenus
 * collection): the fields under `general` move to the top level, `header` is dropped. Raw
 * documents, because the local API reads a stored value through the new field config. A
 * document without `general` (a fresh database) is left alone.
 */

const siteSettingsSchema = z.looseObject({ general: z.looseObject({}).optional() })

/** The keys the flattened global holds, moved back under `general` by `down`. */
const GENERAL_KEYS = [
  'siteName',
  'category',
  'siteHost',
  'siteURL',
  'titleTemplate',
  'description',
  'fallbackOgBackground',
  'errorHero',
] as const

const filter = { globalType: GlobalSlug.SiteSettings }

export async function up({ payload, session }: MigrateUpArgs): Promise<void> {
  const globals = payload.db.globals.collection
  const raw = await globals.findOne(filter, { session })
  const doc = siteSettingsSchema.safeParse(raw)

  if (!raw || !doc.success || !doc.data.general) return

  await globals.updateOne(
    { _id: raw._id },
    { $set: doc.data.general, $unset: { general: '', header: '' } },
    { session },
  )

  payload.logger.info('[migration] Site Settings flattened; the header navigation was dropped')
}

/** Back under `general`; the dropped header navigation is not restored. */
export async function down({ payload, session }: MigrateDownArgs): Promise<void> {
  const globals = payload.db.globals.collection
  const raw = await globals.findOne(filter, { session })

  if (!raw || 'general' in raw) return

  const general = Object.fromEntries(
    GENERAL_KEYS.flatMap((key) => (key in raw ? [[key, raw[key]]] : [])),
  )

  await globals.updateOne(
    { _id: raw._id },
    {
      $set: { general },
      $unset: Object.fromEntries(GENERAL_KEYS.map((key) => [key, ''])),
    },
    { session },
  )
}
