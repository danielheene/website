import type { CollectionAfterChangeHook } from 'payload'

import { isTriggeredByTask } from '@/lib/documentTasks/context'
import { enqueueDocumentTask } from '@/lib/documentTasks/enqueueDocumentTask'
import { CollectionSlug } from '@/types/collections'
import { TaskSlug } from '@/types/jobs-queue'
import type { MediaAudio } from '@/types/payload'

/** Queues the waveform measurement for a new file; decoding a long file is a job, not hook work. */
export const generatePeaks: CollectionAfterChangeHook<MediaAudio> = async ({
  context,
  doc,
  req,
  previousDoc,
  operation,
}) => {
  if (isTriggeredByTask(context, TaskSlug.GenerateAudioPeaks)) return doc

  const isNewFile = operation === 'create' || doc.checksum !== previousDoc?.checksum

  if (isNewFile) {
    await enqueueDocumentTask({
      payload: req.payload,
      task: TaskSlug.GenerateAudioPeaks,
      collection: CollectionSlug.MediaAudios,
      doc,
    })
  }

  return doc
}
