'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { requireSession } from '@/lib/actions/requireSession'
import type { BilingualLanguage } from '@/types/bilingualLanguage'
import { QueueSlug, TaskSlug } from '@/types/jobs-queue'

type Args = {
  collectionSlug: string
  docId?: string
  path: string
  sourceLanguage: BilingualLanguage
  targetLanguage: BilingualLanguage
  sourceValue: SerializedEditorState
}

/**
 * Queues an `AutoTranslateBilingualField` job in `'manual'` mode for a
 * translate-button click. The worker runs it; the caller only needs the id to
 * open the `bilingual-translate:<jobId>` SSE subscription and does not wait
 * for the translation itself to finish here.
 */
export const enqueueBilingualTranslation = async (
  args: Args,
): Promise<{
  jobId: string
}> => {
  // the job makes paid Anthropic calls
  await requireSession()

  const payload = await getPayload({
    config,
  })

  const job = await payload.jobs.queue({
    task: TaskSlug.AutoTranslateBilingualField,
    queue: QueueSlug.Default,
    input: {
      mode: 'manual',
      collectionSlug: args.collectionSlug,
      docId: args.docId,
      path: args.path,
      sourceLanguage: args.sourceLanguage,
      targetLanguage: args.targetLanguage,
      // see the matching comment in enqueueAutoTranslate.ts
      sourceValue: { ...args.sourceValue },
    },
  })

  return {
    jobId: String(job.id),
  }
}
