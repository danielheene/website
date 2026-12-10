import { createHash } from 'node:crypto'

import type { TaskConfig } from 'payload'

import { handlerPath } from '@/jobs-queue/lib/handlerPath'
import { DOCUMENT_TASKS } from '@/lib/documentTasks/definitions'
import { TaskSlug } from '@/types/jobs-queue'

/**
 * Queues one document task for every document of a collection, or for the `ids` selected in its
 * list view, with the steps forwarded: started from the collection's list menu, or
 * `bun run regenerate` on the CLI. One run per task, collection and selection at a time.
 */
export const regenerate: TaskConfig<TaskSlug['Regenerate']> = {
  slug: TaskSlug.Regenerate,
  label: 'Regenerate Collection',
  retries: 1,
  concurrency: {
    key: ({ input }) => {
      // a selection runs apart from a whole-collection run and from other selections
      const scope = input.ids?.length
        ? `:${createHash('sha1')
            .update([...input.ids].sort().join(','))
            .digest('hex')
            .slice(0, 12)}`
        : ''

      return `regenerate:${input.task}:${input.collection}${scope}`
    },
    exclusive: true,
    supersedes: true,
  },
  inputSchema: [
    {
      name: 'task',
      type: 'select',
      required: true,
      options: [...DOCUMENT_TASKS],
    },
    {
      name: 'collection',
      type: 'text',
      required: true,
    },
    {
      name: 'steps',
      type: 'text',
      hasMany: true,
    },
    {
      name: 'ids',
      type: 'text',
      hasMany: true,
    },
  ],
  outputSchema: [
    {
      name: 'queued',
      type: 'number',
    },
  ],
  handler: handlerPath('regenerate.ts'),
}
