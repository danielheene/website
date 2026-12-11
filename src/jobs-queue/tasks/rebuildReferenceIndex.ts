import type { TaskConfig } from 'payload'

import { handlerPath } from '@/jobs-queue/lib/handlerPath'
import { TaskSlug } from '@/types/jobs-queue'

/**
 * Rebuilds the whole reference index from every tracked document and global: started from the
 * Document References list menu. One concurrency key, so runs never overlap and a queued one
 * replaces another that hasn't started.
 */
export const rebuildReferenceIndex: TaskConfig<TaskSlug['RebuildReferenceIndex']> = {
  slug: TaskSlug.RebuildReferenceIndex,
  label: 'Rebuild Reference Index',
  retries: 1,
  concurrency: {
    key: () => TaskSlug.RebuildReferenceIndex,
    exclusive: true,
    supersedes: true,
  },
  outputSchema: [
    {
      name: 'documents',
      type: 'number',
    },
    {
      name: 'references',
      type: 'number',
    },
  ],
  handler: handlerPath('rebuildReferenceIndex.ts'),
}
