import type { Payload, Where } from 'payload'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { checkJobsHealth } from './checkJobsHealth'

const now = new Date('2026-01-01T00:00:00.000Z')
const recentHeartbeat = new Date(now.getTime() - 60 * 1000).toISOString()
const staleHeartbeat = new Date(now.getTime() - 10 * 60 * 1000).toISOString()

const hasClause = (where: Where | undefined, field: string) =>
  JSON.stringify(where ?? {}).includes(`"${field}"`)

/** A Payload stub whose counts depend on which clause the query filters by. */
const mockPayload = ({
  stalled = 0,
  stuck = 0,
  heartbeatAt = recentHeartbeat,
}: {
  stalled?: number
  stuck?: number
  heartbeatAt?: string | null
}) =>
  // SAFETY: checkJobsHealth only calls count and find
  ({
    count: vi.fn(({ where }: { where?: Where }) => {
      if (hasClause(where, 'waitUntil')) return Promise.resolve({ totalDocs: stalled })
      if (hasClause(where, 'processing')) return Promise.resolve({ totalDocs: stuck })
      return Promise.resolve({ totalDocs: 0 })
    }),
    find: vi.fn(({ where }: { where?: Where }) =>
      Promise.resolve({
        docs: hasClause(where, 'taskSlug') && heartbeatAt ? [{ completedAt: heartbeatAt }] : [],
      }),
    ),
  }) as unknown as Payload

describe('checkJobsHealth', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(now)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is healthy with a recent heartbeat and no stalled or stuck jobs', async () => {
    const health = await checkJobsHealth(mockPayload({}))

    expect(health).toMatchObject({
      healthy: true,
      stalledCount: 0,
      stuckCount: 0,
      heartbeatStale: false,
    })
  })

  it('is unhealthy when a job is stuck in processing', async () => {
    const health = await checkJobsHealth(mockPayload({ stuck: 1 }))

    expect(health).toMatchObject({ healthy: false, stuckCount: 1 })
  })

  it('is unhealthy when a due job is overdue', async () => {
    const health = await checkJobsHealth(mockPayload({ stalled: 2 }))

    expect(health).toMatchObject({ healthy: false, stalledCount: 2 })
  })

  it('is unhealthy when the heartbeat is stale or missing', async () => {
    for (const heartbeatAt of [staleHeartbeat, null]) {
      const health = await checkJobsHealth(mockPayload({ heartbeatAt }))

      expect(health).toMatchObject({ healthy: false, heartbeatStale: true })
    }
  })
})
