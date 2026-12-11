import { describe, expect, it, vi } from 'vitest'

vi.mock('@payload-config', () => ({
  default: {},
}))

import { FEATURED_TOPICS_TAG } from '@/lib/blog/featuredTopics'
import { LATEST_RESUME_DOCUMENT_TAG } from '@/lib/fetchers/fetchLatestResumeDocument'
import { CollectionSlug } from '@/types/collections'

import { cacheEntriesFor } from './cacheEntries'
import { CONTENT_TAGS, MEDIA_USAGE_TAGS } from './tags'

describe('cacheEntriesFor', () => {
  it('maps content documents to the content tags and their path', () => {
    expect(cacheEntriesFor(CollectionSlug.Pages, 'home')).toEqual({
      tags: CONTENT_TAGS,
      paths: ['/'],
    })
    expect(cacheEntriesFor(CollectionSlug.BlogPosts, 'hello')).toEqual({
      tags: CONTENT_TAGS,
      paths: ['/blog/post/hello'],
    })
    expect(cacheEntriesFor(CollectionSlug.BlogTopics, 'cms')).toEqual({
      tags: [...CONTENT_TAGS, FEATURED_TOPICS_TAG],
      paths: ['/blog/cms'],
    })
  })

  it('omits the path without a slug', () => {
    expect(cacheEntriesFor(CollectionSlug.Pages, null).paths).toEqual([])
  })

  it('maps résumé documents to their own tags', () => {
    expect(cacheEntriesFor(CollectionSlug.ResumeDocuments, 'cv-2026')).toEqual({
      tags: [LATEST_RESUME_DOCUMENT_TAG, `${CollectionSlug.ResumeDocuments}:cv-2026`],
      paths: [],
    })
  })

  it('clears everything that embeds media for a media document', () => {
    expect(cacheEntriesFor(CollectionSlug.MediaImages, 'photo.jpg')).toEqual({
      tags: [CollectionSlug.MediaImages, ...MEDIA_USAGE_TAGS],
      paths: [],
    })
  })
})
