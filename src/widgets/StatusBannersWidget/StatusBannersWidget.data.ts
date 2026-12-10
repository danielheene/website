import config from '@payload-config'
import { getPayload } from 'payload'

import { CollectionSlug } from '@/types/collections'
import { QueueSlug } from '@/types/jobs-queue'
import type { PayloadJob } from '@/types/payload'

export type StaleJob = PayloadJob & {
  /** Whole minutes since `waitUntil`, measured when the jobs were fetched. */
  overdueMinutes: number
}

/**
 * Returns all pending jobs whose `waitUntil` is in the past — i.e. they
 * should have been picked up by the queue worker but haven't been yet.
 * Heartbeat jobs are excluded (they're internal liveness signals).
 */
export const fetchStaleJobs = async (): Promise<StaleJob[]> => {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection: CollectionSlug.PayloadJobs,
    draft: false,
    where: {
      and: [
        {
          completedAt: {
            exists: false,
          },
        },
        {
          hasError: {
            not_equals: true,
          },
        },
        {
          processing: {
            not_equals: true,
          },
        },
        {
          queue: {
            not_equals: QueueSlug.Heartbeat,
          },
        },
        {
          waitUntil: {
            less_than: new Date().toISOString(),
          },
        },
      ],
    },
  })

  const now = Date.now()

  return docs.flatMap((job) =>
    job.id && job.waitUntil && (job.taskSlug ?? job.workflowSlug)
      ? [
          {
            ...job,
            overdueMinutes: Math.round((now - new Date(job.waitUntil).getTime()) / 60_000),
          },
        ]
      : [],
  )
}
