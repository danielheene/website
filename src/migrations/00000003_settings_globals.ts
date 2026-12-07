import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { fillSettingsGlobals } from '@/migrations/fixtures/createFixtures'

/** Fills the settings globals: site, user (public facts only) and PDF generator. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await fillSettingsGlobals({ payload, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}
