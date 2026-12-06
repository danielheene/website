import { beforeEach, describe, expect, it, vi } from 'vitest'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { RESUME_TAGS } from '@/lib/revalidation/tags'

import { revalidateResumeDataHooks } from './revalidateResumeData'

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

type AfterChangeArgs = Parameters<typeof revalidateResumeDataHooks.afterChange>[0]
type AfterDeleteArgs = Parameters<typeof revalidateResumeDataHooks.afterDelete>[0]

const change = (doc: object, previousDoc: object, context = {}) =>
  // SAFETY: the hook reads only doc, previousDoc and context
  revalidateResumeDataHooks.afterChange({ doc, previousDoc, context } as unknown as AfterChangeArgs)

const expected = {
  tags: RESUME_TAGS,
  paths: ['/resume'],
  profile: 'immediate',
}

describe('revalidateResumeDataHooks', () => {
  beforeEach(() => {
    vi.mocked(revalidateCache).mockClear()
  })

  it('clears every résumé tag and the résumé page when published data changes', async () => {
    await change({ _status: 'published' }, { _status: 'published' })

    expect(revalidateCache).toHaveBeenCalledWith(expected)
  })

  it('clears the caches when a document is unpublished', async () => {
    await change({ _status: 'draft' }, { _status: 'published' })

    expect(revalidateCache).toHaveBeenCalledWith(expected)
  })

  it('skips draft saves of unpublished documents', async () => {
    await change({ _status: 'draft' }, { _status: 'draft' })

    expect(revalidateCache).not.toHaveBeenCalled()
  })

  it('honors skipRevalidate', async () => {
    await change({ _status: 'published' }, {}, { skipRevalidate: true })

    expect(revalidateCache).not.toHaveBeenCalled()
  })

  it('clears the caches after a delete', async () => {
    // SAFETY: the hook reads only doc and context
    await revalidateResumeDataHooks.afterDelete({
      doc: {},
      context: {},
    } as unknown as AfterDeleteArgs)

    expect(revalidateCache).toHaveBeenCalledWith(expected)
  })
})
