import { describe, expect, it, vi } from 'vitest'

import { narrationHash, postNarrationText } from '@/lib/blog/narrationText'
import { TaskSlug } from '@/types/jobs-queue'

import { enqueueGenerateAudio } from './enqueueGenerateAudio'

const text = (value: string) => ({
  root: {
    type: 'root',
    children: [{ type: 'paragraph', children: [{ type: 'text', text: value }] }],
  },
})

const base = {
  id: 'post-1',
  slug: 'post',
  title: 'Post',
  _status: 'published',
  content: text('Body text.'),
}

const recorded = {
  ...base,
  audio: { file: 'audio-1', sourceHash: narrationHash(postNarrationText(base)) },
}

const run = async (doc: Record<string, unknown>, context: Record<string, unknown> = {}) => {
  const queue = vi.fn()

  await enqueueGenerateAudio({
    // oxlint-disable-next-line typescript/no-explicit-any -- the hook only reads the fields passed here
    req: { payload: { jobs: { queue } } } as any,
    // oxlint-disable-next-line typescript/no-explicit-any -- as above
    doc: { ...recorded, ...doc } as any,
    context,
    // oxlint-disable-next-line typescript/no-explicit-any -- as above
  } as any)

  return queue
}

describe('enqueueGenerateAudio', () => {
  it('queues a published post without audio', async () => {
    const queue = await run({ audio: null })

    expect(queue).toHaveBeenCalledOnce()
    expect(queue.mock.calls[0][0]).toMatchObject({ task: TaskSlug.GenerateBlogPostAudio })
  })

  it('queues a published post whose content text changed', async () => {
    expect(await run({ content: text('A new body text.') })).toHaveBeenCalledOnce()
  })

  it('queues a published post whose title changed', async () => {
    expect(await run({ title: 'Renamed' })).toHaveBeenCalledOnce()
  })

  it('skips a post whose narrated text is already recorded', async () => {
    expect(await run({})).not.toHaveBeenCalled()
  })

  it('skips drafts', async () => {
    expect(await run({ _status: 'draft', audio: null })).not.toHaveBeenCalled()
  })

  it('skips trashed posts', async () => {
    expect(await run({ deletedAt: '2026-01-01', audio: null })).not.toHaveBeenCalled()
  })

  it('skips posts without content text', async () => {
    expect(await run({ content: null, audio: null })).not.toHaveBeenCalled()
  })

  it('skips the write the task makes itself', async () => {
    expect(
      await run({ audio: null }, { triggeredByTask: TaskSlug.GenerateBlogPostAudio }),
    ).not.toHaveBeenCalled()
  })
})
