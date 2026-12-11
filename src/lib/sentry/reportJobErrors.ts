import type { PayloadLogger } from 'payload'

import { captureException } from '@sentry/node'
import { z } from 'zod'

const PINO_ERROR_LEVEL = 50

/**
 * The entry Payload logs when a task or workflow attempt fails (`handleTaskError`,
 * `handleWorkflowError`): it catches the error itself, never rethrows it, and logs it as `err`.
 */
const jobErrorEntrySchema = z.object({
  err: z.instanceof(Error),
  msg: z.string().regex(/^Error running (task|job) /),
  job: z.object({ id: z.union([z.string(), z.number()]) }).optional(),
  taskSlug: z.string().optional(),
})

/**
 * A pino `logMethod` hook that reports failed job attempts to Sentry: the job runner only logs
 * them, and the Sentry plugin's `afterError` hook covers API requests, not jobs. Other entries
 * pass through untouched, so API errors aren't reported twice.
 */
export function reportJobErrors(
  this: PayloadLogger,
  args: Parameters<PayloadLogger['error']>,
  method: PayloadLogger['error'],
  level: number,
): void {
  const entry = level >= PINO_ERROR_LEVEL ? jobErrorEntrySchema.safeParse(args[0]) : null

  if (entry?.success) {
    const { err, msg, job, taskSlug } = entry.data

    captureException(err, {
      tags: { source: 'payload-jobs', taskSlug },
      extra: { jobId: job === undefined ? undefined : String(job.id), message: msg },
    })
  }

  method.apply(this, args)
}
