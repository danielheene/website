import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { createSkills } from '@/migrations/fixtures/createFixtures'

/** Creates the résumé skills, tagged by the skill tags of 00000004. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await createSkills({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}
