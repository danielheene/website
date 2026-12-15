import type { Payload, TaskHandler } from 'payload'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { isProductionHost } from '@/lib/isProductionHost'
import { publish } from '@/lib/RedisHandler'
import { cleanPages, type SeedProgress, seedPages } from '@/lib/seed/pages'
import { cleanPosts, seedPosts } from '@/lib/seed/posts'
import type { SeedableCollection } from '@/lib/seed/seedableCollection'
import { cleanTopics, seedTopics } from '@/lib/seed/topics'
import { seedTaskChannel } from '@/lib/sse/channels'
import { TaskSlug } from '@/types/jobs-queue'

type SeedRoutine = {
  seed: (
    payload: Payload,
    count: number,
    onProgress: (progress: SeedProgress) => void,
  ) => Promise<Record<string, number>>
  clean: (
    payload: Payload,
    onProgress: (progress: SeedProgress) => void,
  ) => Promise<Record<string, number>>
}

/**
 * One seed/clean routine per seedable collection, each reporting progress
 * the same way (`SeedProgress`) and resolving to a label → count bag for
 * the success toast (see `SeedTaskProgress['counts']`).
 */
const SEED_ROUTINES: Record<SeedableCollection, SeedRoutine> = {
  pages: {
    seed: async (payload, count, onProgress) => {
      const { created } = await seedPages(payload, count, onProgress)

      return {
        'pages created': created,
      }
    },
    clean: async (payload, onProgress) => {
      const { deleted, deletedMedia } = await cleanPages(payload, onProgress)

      return {
        'pages deleted': deleted,
        'images deleted': deletedMedia,
      }
    },
  },
  posts: {
    seed: async (payload, count, onProgress) => {
      const { created, kitchenSink } = await seedPosts(payload, count, onProgress)

      return {
        'posts created': created,
        'kitchen sink created': kitchenSink === 'created' ? 1 : 0,
        'kitchen sink refreshed': kitchenSink === 'updated' ? 1 : 0,
      }
    },
    clean: async (payload, onProgress) => {
      const { deleted, deletedMedia } = await cleanPosts(payload, onProgress)

      return {
        'posts deleted': deleted,
        'media deleted': deletedMedia,
      }
    },
  },
  topics: {
    seed: async (payload, count, onProgress) => {
      const { created } = await seedTopics(payload, count, onProgress)

      return {
        'topics created': created,
      }
    },
    clean: async (payload, onProgress) => {
      const { deleted, skipped } = await cleanTopics(payload, onProgress)

      return {
        'topics deleted': deleted,
        // present even at 0 so a fully-clean run doesn't silently omit it —
        // omitting entirely would read as "nothing was checked" rather than
        // "nothing needed skipping"
        'topics skipped (still referenced)': skipped,
      }
    },
  },
}

const run: TaskHandler<TaskSlug['SeedCollection']> = async ({ input, job, req }) => {
  const { payload } = req

  const channel = seedTaskChannel(String(job.id))

  const onProgress = (progress: SeedProgress) => {
    void publish(channel, {
      status: 'progress',
      ...progress,
    })
  }

  try {
    // the action refuses already; a job queued another way must not seed production either
    if (isProductionHost()) throw new Error('Seeding is disabled on the production site.')

    const routine = SEED_ROUTINES[input.collection]

    let counts: Record<string, number>

    if (input.mode === 'seed') {
      counts = await routine.seed(payload, input.count ?? 1, onProgress)
    } else if (input.mode === 'clean') {
      counts = await routine.clean(payload, onProgress)
    } else {
      throw new Error(`Unknown seed mode: "${String(input.mode)}"`)
    }

    await publish(channel, {
      status: 'success',
      counts,
    })
  } catch (error) {
    await publish(channel, {
      status: 'error',
      message: extractErrorMessage(error),
    })
    throw error
  }

  return {
    output: {},
  }
}

export const handler = run
