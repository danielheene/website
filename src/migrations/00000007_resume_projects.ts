import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { createProjects } from '@/migrations/fixtures/createFixtures'

/** Creates the résumé projects, without images. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await createProjects({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}
