import type { TaskHandler } from 'payload'

import { rebuildReferenceIndex } from '@/lib/references/rebuildReferenceIndex'
import { TaskSlug } from '@/types/jobs-queue'

const run: TaskHandler<TaskSlug['RebuildReferenceIndex']> = async ({ req }) => ({
  output: await rebuildReferenceIndex(req.payload),
})

export const handler = run
