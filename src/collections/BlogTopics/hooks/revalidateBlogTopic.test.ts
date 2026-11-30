import { beforeEach, describe, expect, it, vi } from 'vitest'

import { FEATURED_TOPICS_TAG } from '@/lib/blog/featuredTopics'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CONTENT_TAGS } from '@/lib/revalidation/tags'

import { revalidateBlogTopic } from './revalidateBlogTopic'

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('revalidateBlogTopic', () => {
  it('clears every content tag and the featured-topics navigation', async () => {
    // SAFETY: the hook only reads `doc.slug`, `previousDoc.slug`, `context` and `req.payload.logger`.
    await revalidateBlogTopic({
      doc: { slug: 'cms' },
      previousDoc: { slug: 'cms' },
      context: {},
      req: { payload: { logger: { info: vi.fn() } } },
    } as never)

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: [...CONTENT_TAGS, FEATURED_TOPICS_TAG],
      paths: ['/blog/cms'],
    })
  })

  it('also clears the old path of a renamed topic', async () => {
    // SAFETY: the hook only reads `doc.slug`, `previousDoc.slug`, `context` and `req.payload.logger`.
    await revalidateBlogTopic({
      doc: { slug: 'payload' },
      previousDoc: { slug: 'cms' },
      context: {},
      req: { payload: { logger: { info: vi.fn() } } },
    } as never)

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: [...CONTENT_TAGS, FEATURED_TOPICS_TAG],
      paths: ['/blog/payload', '/blog/cms'],
    })
  })
})
