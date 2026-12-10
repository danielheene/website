'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { requireSession } from '@/lib/actions/requireSession'
import { isProductionHost } from '@/lib/isProductionHost'
import { SEEDABLE_COLLECTIONS, type SeedableCollection } from '@/lib/seed/seedableCollection'
import { QueueSlug, TaskSlug } from '@/types/jobs-queue'

const SEED_MODES = ['seed', 'clean'] as const

const isSeedableCollection = (value: string): value is SeedableCollection =>
  // SAFETY: widened only to call includes; the guard narrows the result
  (SEEDABLE_COLLECTIONS as readonly string[]).includes(value)

const isSeedMode = (value: string): value is (typeof SEED_MODES)[number] =>
  // SAFETY: widened only to call includes; the guard narrows the result
  (SEED_MODES as readonly string[]).includes(value)

type Args = {
  collection: string
  mode: 'seed' | 'clean'
  count?: number
}

/**
 * Queues a `SeedCollection` job. The worker (`scripts/start-worker.mjs`)
 * runs it; the caller only needs the id to open the `seed-task:<jobId>` SSE
 * subscription and does not wait for seeding/cleaning to finish here.
 */
export const enqueueSeedCollection = async (
  args: Args,
): Promise<{
  jobId: string
}> => {
  await requireSession()

  // the menu hides the buttons there, but the action is reachable on its own
  if (isProductionHost()) {
    throw new Error('Seeding is disabled on the production site.')
  }

  if (!isSeedableCollection(args.collection)) {
    throw new Error(`Unknown seedable collection: "${args.collection}"`)
  }

  if (!isSeedMode(args.mode)) {
    throw new Error(`Unknown seed mode: "${String(args.mode)}"`)
  }

  const payload = await getPayload({
    config,
  })

  const job = await payload.jobs.queue({
    task: TaskSlug.SeedCollection,
    queue: QueueSlug.Default,
    input: {
      collection: args.collection,
      mode: args.mode,
      count: args.count,
    },
  })

  return {
    jobId: String(job.id),
  }
}
