import type { Payload, Where } from 'payload'

import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'

/**
 * How long a due job can sit unprocessed before the
 * queue counts as stalled. Generous relative to the app/worker's autoRun cron
 * (`* * * * *`, i.e. every minute): a couple of missed ticks in a row is a
 * real problem, one slow tick is normal jitter.
 */
export const STALLED_AFTER_MS = 5 * 60 * 1000

/**
 * How long a job marked `processing` can go without a write before it counts
 * as stuck. Payload's runner never claims a job that is still `processing`, so
 * one left behind by a killed worker stays there for good. Payload writes the
 * job after each task, so this outlasts the longest single task (post
 * narration, PDF rendering).
 */
export const STUCK_AFTER_MS = 15 * 60 * 1000

/** Recent-failure window: failures older than this don't affect current health. */
const RECENT_FAILURE_WINDOW_MS = 60 * 60 * 1000

/**
 * How long since the last completed `HeartbeatPing` before the worker
 * processing that queue counts as unresponsive. Generous relative to its
 * own every-minute schedule for the same reason as `STALLED_AFTER_MS`.
 */
const HEARTBEAT_STALE_AFTER_MS = 3 * 60 * 1000

/**
 * A job that hasn't completed and isn't already marked failed — the shared
 * "still pending" predicate both this health check and `scopeJobsList`'s
 * `Pending`/`Stale` filters build on, so the admin list and this check never
 * disagree about which jobs count as outstanding.
 */
export const NOT_FINISHED_WHERE: Where[] = [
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
]

/**
 * Unfinished, not claimed by a worker and due for longer than
 * `STALLED_AFTER_MS`. A job queued to run immediately has no `waitUntil`, so
 * it is due from its `createdAt`. A claimed job is left to {@link stuckWhere}.
 * Shared with {@link scopeJobsList}'s `Stale` filter so the admin list shows
 * the same jobs this check counts.
 */
export const stalledWhere = (now: number): Where => {
  const dueBefore = new Date(now - STALLED_AFTER_MS).toISOString()

  return {
    and: [
      ...NOT_FINISHED_WHERE,
      {
        processing: {
          not_equals: true,
        },
      },
      {
        or: [
          {
            waitUntil: {
              less_than: dueBefore,
            },
          },
          {
            and: [
              {
                waitUntil: {
                  exists: false,
                },
              },
              {
                createdAt: {
                  less_than: dueBefore,
                },
              },
            ],
          },
        ],
      },
    ],
  }
}

/** Unfinished, claimed by a worker and not written to for longer than `STUCK_AFTER_MS`. */
export const stuckWhere = (now: number): Where => ({
  and: [
    ...NOT_FINISHED_WHERE,
    {
      processing: {
        equals: true,
      },
    },
    {
      updatedAt: {
        less_than: new Date(now - STUCK_AFTER_MS).toISOString(),
      },
    },
  ],
})

export type JobsHealth = {
  healthy: boolean
  pendingCount: number
  stalledCount: number
  stuckCount: number
  recentFailureCount: number
  lastCompletedAt: string | null
  lastHeartbeatAt: string | null
  heartbeatStale: boolean
  checkedAt: string
}

/**
 * Reports job-queue health by querying the `payload-jobs` collection
 * directly, rather than relying on the queue's own scheduled tasks to signal
 * health themselves — except for `heartbeatPing`, whose own completion
 * record is used here as a second, independent signal: a worker can have no
 * stalled jobs simply because nothing has been enqueued, so the absence of a
 * recent heartbeat is the only way to tell "queue is idle" apart from "queue
 * runner stopped." Shared between the Next.js `/api/health/worker` route and
 * the standalone worker health server (`scripts/health-server.ts`) so both
 * report identical numbers from the same DB-backed truth.
 */
export const checkJobsHealth = async (payload: Payload): Promise<JobsHealth> => {
  const now = Date.now()
  const recentFailureSince = new Date(now - RECENT_FAILURE_WINDOW_MS).toISOString()
  const heartbeatStaleBefore = new Date(now - HEARTBEAT_STALE_AFTER_MS).toISOString()

  const [pending, stalled, stuck, recentFailures, lastCompleted, lastHeartbeat] = await Promise.all(
    [
      payload.count({
        collection: CollectionSlug.PayloadJobs,
        where: {
          and: NOT_FINISHED_WHERE,
        },
      }),
      payload.count({
        collection: CollectionSlug.PayloadJobs,
        where: stalledWhere(now),
      }),
      payload.count({
        collection: CollectionSlug.PayloadJobs,
        where: stuckWhere(now),
      }),
      payload.count({
        collection: CollectionSlug.PayloadJobs,
        where: {
          and: [
            {
              hasError: {
                equals: true,
              },
            },
            {
              updatedAt: {
                greater_than: recentFailureSince,
              },
            },
          ],
        },
      }),
      payload.find({
        collection: CollectionSlug.PayloadJobs,
        where: {
          completedAt: {
            exists: true,
          },
        },
        sort: '-completedAt',
        limit: 1,
        select: {
          completedAt: true,
        },
      }),
      payload.find({
        collection: CollectionSlug.PayloadJobs,
        where: {
          and: [
            {
              taskSlug: {
                equals: TaskSlug.HeartbeatPing,
              },
            },
            {
              completedAt: {
                exists: true,
              },
            },
          ],
        },
        sort: '-completedAt',
        limit: 1,
        select: {
          completedAt: true,
        },
      }),
    ],
  )

  const lastHeartbeatAt = lastHeartbeat.docs[0]?.completedAt ?? null
  const heartbeatStale = lastHeartbeatAt === null || lastHeartbeatAt < heartbeatStaleBefore

  return {
    healthy: stalled.totalDocs === 0 && stuck.totalDocs === 0 && !heartbeatStale,
    pendingCount: pending.totalDocs,
    stalledCount: stalled.totalDocs,
    stuckCount: stuck.totalDocs,
    recentFailureCount: recentFailures.totalDocs,
    lastCompletedAt: lastCompleted.docs[0]?.completedAt ?? null,
    lastHeartbeatAt,
    heartbeatStale,
    checkedAt: new Date(now).toISOString(),
  }
}
