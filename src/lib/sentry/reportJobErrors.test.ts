import type { PayloadLogger } from 'payload'

import { captureException } from '@sentry/node'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { reportJobErrors as hook } from './reportJobErrors'

vi.mock('@sentry/node', () => ({
  captureException: vi.fn(),
}))

// SAFETY: the hook only hands its `this` on to `method`, a mock here
const logger = {} as PayloadLogger
// SAFETY: the mocks stand in for pino's log method, which takes the entry as its first argument
const reportJobErrors = (args: unknown[], method: ReturnType<typeof vi.fn>, level: number) =>
  hook.call(
    logger,
    args as Parameters<PayloadLogger['error']>,
    method as PayloadLogger['error'],
    level,
  )

const ERROR = 50
const INFO = 30

describe('reportJobErrors', () => {
  beforeEach(() => {
    vi.mocked(captureException).mockClear()
  })

  it('reports a failed task attempt with its job and task slug, and still logs it', () => {
    const method = vi.fn()
    const err = new Error('ENOENT: no such file, open /app/public/fonts/x.ttf')
    const entry = {
      err,
      job: { id: 'job-1' },
      msg: 'Error running task BuildResumeFile:en. Attempt 1/4',
      taskSlug: 'generateResumeFile',
    }

    reportJobErrors([entry], method, ERROR)

    expect(captureException).toHaveBeenCalledWith(err, {
      tags: { source: 'payload-jobs', taskSlug: 'generateResumeFile' },
      extra: { jobId: 'job-1', message: entry.msg },
    })
    expect(method).toHaveBeenCalledWith(entry)
  })

  it('reports a failed workflow run', () => {
    const err = new Error('boom')

    reportJobErrors(
      [{ err, msg: 'Error running job generateResumeDocument id: 7 attempt 1' }],
      vi.fn(),
      ERROR,
    )

    expect(captureException).toHaveBeenCalledWith(err, expect.anything())
  })

  it('leaves other errors and lower levels to the Sentry plugin and the log', () => {
    const method = vi.fn()

    reportJobErrors([{ err: new Error('x'), msg: 'Unhandled API error' }], method, ERROR)
    reportJobErrors([{ err: new Error('x'), msg: 'Error running task a' }], method, INFO)
    reportJobErrors(['Error running task a'], method, ERROR)

    expect(captureException).not.toHaveBeenCalled()
    expect(method).toHaveBeenCalledTimes(3)
  })
})
