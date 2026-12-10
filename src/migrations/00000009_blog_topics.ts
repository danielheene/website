import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { createTopics } from '@/migrations/fixtures/createFixtures'

/** Creates the blog topics with their descriptions; featured ones are flagged. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await createTopics({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}
