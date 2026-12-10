'use server'

import { z } from 'zod'

import { requireSession } from '@/lib/actions/requireSession'
import { enqueueGenerateResumeDocument } from '@/lib/enqueueGenerateResumeDocument'

type QueuedGeneration = {
  jobId: string
  waitUntil: string
}

/**
 * Queues a résumé generation that starts right away (the PDF Generator's Generate button). The
 * hooks queue theirs through `enqueueGenerateResumeDocument` directly, throttled by the settings.
 */
export const enqueueGenerateResumeDocumentNowAction = async (): Promise<QueuedGeneration> => {
  await requireSession()

  return enqueueGenerateResumeDocument({
    forceNow: true,
  })
}

const scheduledGenerationInput = z.object({
  generateThrottle: z.number().int().min(0),
  timeoutBetweenJobs: z.number().int().min(0),
  maximumRetries: z.number().int().min(0).max(10),
})

/**
 * Queues a résumé generation scheduled like the hooks' (after the last run plus the timeout, then
 * the throttle), with the timing and retries given for this run instead of the saved settings.
 */
export const enqueueScheduledGenerateResumeDocumentAction = async (
  args: z.input<typeof scheduledGenerationInput>,
): Promise<QueuedGeneration> => {
  await requireSession()

  const parsed = scheduledGenerationInput.safeParse(args)

  if (!parsed.success) throw new Error(z.prettifyError(parsed.error))

  return enqueueGenerateResumeDocument(parsed.data)
}
