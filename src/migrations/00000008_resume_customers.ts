import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { createCustomers } from '@/migrations/fixtures/createFixtures'

/** Creates the résumé customers with their SVG logos, in marquee order. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await createCustomers({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}
