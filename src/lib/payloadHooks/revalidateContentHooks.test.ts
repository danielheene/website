import { beforeEach, describe, expect, it, vi } from 'vitest'

import { FEATURED_TOPICS_TAG } from '@/lib/blog/featuredTopics'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CONTENT_TAGS } from '@/lib/revalidation/tags'
import { CollectionSlug } from '@/types/collections'

import { revalidateContentHooks } from './revalidateContentHooks'

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

type Doc = { slug?: string; _status?: 'draft' | 'published' }

const pages = revalidateContentHooks(CollectionSlug.Pages)
const posts = revalidateContentHooks(CollectionSlug.BlogPosts)
const topics = revalidateContentHooks(CollectionSlug.BlogTopics)

const change = (hooks: typeof pages, doc: Doc, previousDoc: Doc, context = {}) =>
  // SAFETY: the hook reads only doc, previousDoc, context and req.payload.logger
  hooks.afterChange({
    doc,
    previousDoc,
    context,
    req: { payload: { logger: { info: vi.fn() } } },
  } as never)

const remove = (hooks: typeof pages, doc: Doc, context = {}) =>
  // SAFETY: the hook reads only doc and context
  hooks.afterDelete({ doc, context } as never)

const published = (slug: string): Doc => ({ slug, _status: 'published' })
const draft = (slug: string): Doc => ({ slug, _status: 'draft' })

beforeEach(() => {
  vi.mocked(revalidateCache).mockClear()
})

describe('revalidateContentHooks', () => {
  it('clears every content tag and the path of a published page', async () => {
    const doc = published('about-me')

    expect(await change(pages, doc, doc)).toBe(doc)
    expect(revalidateCache).toHaveBeenCalledWith({ tags: CONTENT_TAGS, paths: ['/about-me'] })
  })

  it('maps the home page to the root path', async () => {
    await change(pages, published('home'), published('home'))

    expect(revalidateCache).toHaveBeenCalledWith({ tags: CONTENT_TAGS, paths: ['/'] })
  })

  it('also clears the old path of a renamed post', async () => {
    await change(posts, published('new'), published('old'))

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: CONTENT_TAGS,
      paths: ['/blog/post/new', '/blog/post/old'],
    })
  })

  it('clears the old path of an unpublished post', async () => {
    await change(posts, draft('hello'), published('hello'))

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: CONTENT_TAGS,
      paths: ['/blog/post/hello'],
    })
  })

  it('adds the featured-topics tag for topics', async () => {
    await change(topics, published('cms'), {})

    expect(revalidateCache).toHaveBeenCalledWith({
      tags: [...CONTENT_TAGS, FEATURED_TOPICS_TAG],
      paths: ['/blog/cms'],
    })
  })

  it.each([
    ['pages', pages],
    ['posts', posts],
    ['topics', topics],
  ])('leaves the cache alone for a draft save of unpublished %s', async (_name, hooks) => {
    await change(hooks, draft('wip'), draft('wip'))
    await change(hooks, draft('wip'), {})

    expect(revalidateCache).not.toHaveBeenCalled()
  })

  it('skips everything when asked to', async () => {
    await change(pages, published('about-me'), {}, { skipRevalidate: true })
    await remove(pages, published('about-me'), { skipRevalidate: true })

    expect(revalidateCache).not.toHaveBeenCalled()
  })

  it('clears the tags and path of a deleted published document', async () => {
    const doc = published('hello')

    expect(await remove(posts, doc)).toBe(doc)
    expect(revalidateCache).toHaveBeenCalledWith({
      tags: CONTENT_TAGS,
      paths: ['/blog/post/hello'],
    })
  })

  it('ignores a deleted document that was never published', async () => {
    await remove(posts, draft('hello'))

    expect(revalidateCache).not.toHaveBeenCalled()
  })
})
