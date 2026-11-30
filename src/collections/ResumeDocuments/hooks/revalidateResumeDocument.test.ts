import { beforeEach, describe, expect, it, vi } from 'vitest'

import { LATEST_RESUME_DOCUMENT_TAG } from '@/lib/fetchers/fetchLatestResumeDocument'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'

import { revalidateResumeDocumentHooks } from './revalidateResumeDocument'

vi.mock('@payload-config', () => ({
  default: {},
}))

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

type AfterChangeArgs = Parameters<typeof revalidateResumeDocumentHooks.afterChange>[0]
type AfterDeleteArgs = Parameters<typeof revalidateResumeDocumentHooks.afterDelete>[0]

const doc = { slug: 'ABC123' }

describe('revalidateResumeDocumentHooks', () => {
  beforeEach(() => {
    vi.mocked(revalidateCache).mockClear()
  })

  it('clears only "latest" for a new document', async () => {
    // SAFETY: the hook reads only doc, operation and context
    await revalidateResumeDocumentHooks.afterChange({
      doc,
      operation: 'create',
      context: {},
    } as unknown as AfterChangeArgs)

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: [LATEST_RESUME_DOCUMENT_TAG],
      profile: 'immediate',
    })
  })

  it('clears the document and "latest" on an update', async () => {
    // SAFETY: the hook reads only doc, operation and context
    await revalidateResumeDocumentHooks.afterChange({
      doc,
      operation: 'update',
      context: {},
    } as unknown as AfterChangeArgs)

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: [LATEST_RESUME_DOCUMENT_TAG, 'resume-documents:ABC123'],
      profile: 'immediate',
    })
  })

  it('clears the document and "latest" after a delete', async () => {
    // SAFETY: the hook reads only doc and context
    await revalidateResumeDocumentHooks.afterDelete({
      doc,
      context: {},
    } as unknown as AfterDeleteArgs)

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: [LATEST_RESUME_DOCUMENT_TAG, 'resume-documents:ABC123'],
      profile: 'immediate',
    })
  })
})
