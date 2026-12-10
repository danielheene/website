import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { createSkillTags } from '@/migrations/fixtures/createFixtures'

/** Creates every résumé skill tag; skills and jobs relate to them by slug. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await createSkillTags({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}
