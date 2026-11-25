import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

type Args = MigrateUpArgs | MigrateDownArgs

/**
 * The pages' rich text moved from `content` to `richText`, named after the layout that shows it.
 * Moves the field in the documents and their versions, and the field paths of the reference rows
 * whose source is a page (shown in the "used in" lists until the next sync rewrites them).
 */
const renameField = async ({ payload, session }: Args, from: string, to: string) => {
  const db = payload.db.connection.db

  if (!db) throw new Error('No database connection')

  await db
    .collection('pages')
    .updateMany({ [from]: { $exists: true } }, { $rename: { [from]: to } }, { session })

  await db
    .collection('_pages_versions')
    .updateMany(
      { [`version.${from}`]: { $exists: true } },
      { $rename: { [`version.${from}`]: `version.${to}` } },
      { session },
    )

  const references = db.collection('document-references')

  for await (const row of references.find({ sourceCollection: 'pages' }, { session })) {
    const path = String(row.path ?? '')

    if (path !== from && !path.startsWith(`${from}.`)) continue

    await references.updateOne(
      { _id: row._id },
      { $set: { path: `${to}${path.slice(from.length)}` } },
      { session },
    )
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await renameField(args, 'content', 'richText')
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await renameField(args, 'richText', 'content')
}
