import config from '@payload-config'
import { getPayload } from 'payload'

import { CollectionSlug } from '@/types/collections'
import { QueueSlug, WorkflowSlug } from '@/types/jobs-queue'
import { PayloadJob } from '@/types/payload'

/** A job the widget can place on a timeline: it has both ends of its wait. */
export type ScheduledJob = PayloadJob & { waitUntil: string; createdAt: string }

/**
 * Finds every `PayloadJob` that hasn't finished yet — i.e. it's still
 * scheduled (`waitUntil` in the future or already due) or actively
 * processing, and hasn't completed or errored.
 *
 * `GenerateResumeDocument` jobs are surfaced first since they're the most
 * common thing an admin checks in on; the rest sort soonest-due first.
 *
 * `QueueSlug.Heartbeat` jobs are excluded — they're an internal liveness signal,
 * not work an admin needs to review.
 */
export const fetchScheduledJobs = async (): Promise<ScheduledJob[] | null> => {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection: CollectionSlug.PayloadJobs,
    draft: false,
    sort: '-createdAt',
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
          queue: {
            not_equals: QueueSlug.Heartbeat,
          },
        },
      ],
    },
  })

  return docs
    .filter((job): job is ScheduledJob => !!job.id && !!job.waitUntil && !!job.createdAt)
    .sort((a, b) => {
      if (a.workflowSlug === WorkflowSlug.GenerateResumeDocument) return -1

      return new Date(b.waitUntil).getTime() - new Date(a.waitUntil).getTime()
    })
}
