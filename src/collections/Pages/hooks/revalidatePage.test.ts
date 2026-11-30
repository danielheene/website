import { beforeEach, describe, expect, it, vi } from 'vitest'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CONTENT_TAGS } from '@/lib/revalidation/tags'

import { revalidatePage } from './revalidatePage'

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

type HookArgs = Parameters<typeof revalidatePage>[0]

const run = (doc: object, previousDoc: object) =>
  // SAFETY: the hook reads only doc, previousDoc, req.context and req.payload.logger
  revalidatePage({
    doc,
    previousDoc,
    req: { context: {}, payload: { logger: { info: vi.fn() } } },
  } as unknown as HookArgs)

describe('revalidatePage', () => {
  beforeEach(() => {
    vi.mocked(revalidateCache).mockClear()
  })

  it('clears every content tag, as posts, topics and menus link pages', async () => {
    await run(
      { slug: 'about-me', _status: 'published' },
      { slug: 'about-me', _status: 'published' },
    )

    expect(revalidateCache).toHaveBeenCalledWith({ tags: CONTENT_TAGS, paths: ['/about-me'] })
  })

  it('also clears the old path of a renamed page', async () => {
    await run({ slug: 'about', _status: 'published' }, { slug: 'about-me', _status: 'published' })

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: CONTENT_TAGS,
      paths: ['/about', '/about-me'],
    })
  })

  it('clears the path of an unpublished page', async () => {
    await run({ slug: 'home', _status: 'draft' }, { slug: 'home', _status: 'published' })

    expect(revalidateCache).toHaveBeenCalledWith({ tags: CONTENT_TAGS, paths: ['/'] })
  })
})
