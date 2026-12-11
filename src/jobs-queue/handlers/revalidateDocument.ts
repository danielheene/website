import type { CollectionSlug as PayloadCollectionSlug, TaskHandler } from 'payload'

import { loadLatestDocument } from '@/jobs-queue/lib/documentTaskHandler'
import { cacheEntriesFor } from '@/lib/revalidation/cacheEntries'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { TaskSlug } from '@/types/jobs-queue'

const run: TaskHandler<TaskSlug['RevalidateDocument']> = async ({ input, req: { payload } }) => {
  // SAFETY: queued only for the collections listed in the task's definition
  const collection = input.collection as PayloadCollectionSlug
  const doc = await loadLatestDocument(payload, collection, input.id)
  const slug = doc && 'slug' in doc && doc.slug ? String(doc.slug) : null

  await revalidateCache(cacheEntriesFor(input.collection, slug))

  return { output: { updated: true } }
}

export const handler = run
