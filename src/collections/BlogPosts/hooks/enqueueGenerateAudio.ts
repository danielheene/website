import type { CollectionAfterChangeHook } from 'payload'

import { narrationHash, postNarrationText } from '@/lib/blog/narrationText'
import { isTriggeredByTask } from '@/lib/documentTasks/context'
import { enqueueDocumentTask } from '@/lib/documentTasks/enqueueDocumentTask'
import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'
import type { BlogPostData } from '@/types/payload'

/**
 * Queues the audio version of a published post whose narrated text differs from the recorded
 * one. Compared against the stored hash rather than `previousDoc`: publishing a draft that was
 * saved earlier leaves the content unchanged since the last save, but not since the last recording.
 */
export const enqueueGenerateAudio: CollectionAfterChangeHook<BlogPostData> = async ({
  context,
  doc,
  req,
}) => {
  if (isTriggeredByTask(context, TaskSlug.GenerateBlogPostAudio)) return doc

  if (doc._status !== 'published' || doc.deletedAt) return doc

  const text = postNarrationText(doc)

  if (!text) return doc

  if (doc.audio?.file && doc.audio.sourceHash === narrationHash(text)) return doc

  await enqueueDocumentTask({
    payload: req.payload,
    task: TaskSlug.GenerateBlogPostAudio,
    collection: CollectionSlug.BlogPosts,
    doc,
  })

  return doc
}
