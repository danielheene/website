import type { BasePayload } from 'payload'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CollectionSlug } from '@/types/collections'

import { rebuildReferenceIndex } from './rebuildReferenceIndex'

const NOW = new Date('2026-12-10T12:00:00.000Z')

const makePayload = () => {
  const find = vi.fn(({ collection, page }: { collection: string; page: number }) => {
    if (collection === CollectionSlug.MediaImages) {
      return { docs: [{ id: `img-${page}` }], hasNextPage: page < 2 }
    }

    return { docs: [{ id: 'page-1', title: 'Home' }], hasNextPage: false }
  })

  const payload = {
    collections: {
      [CollectionSlug.Pages]: {
        config: { slug: CollectionSlug.Pages, fields: [], versions: { drafts: true } },
      },
      [CollectionSlug.MediaImages]: {
        config: { slug: CollectionSlug.MediaImages, fields: [] },
      },
      [CollectionSlug.DocumentReferences]: {
        config: { slug: CollectionSlug.DocumentReferences, fields: [] },
      },
    },
    config: {
      blocks: [],
      custom: {},
      globals: [{ slug: 'site-settings', fields: [], versions: { drafts: true } }],
    },
    find,
    findGlobal: vi.fn(() => ({})),
    delete: vi.fn((_args: { collection: string; where: unknown }) => ({ docs: [], errors: [] })),
    create: vi.fn(),
  }

  // SAFETY: the rebuild only calls the members stubbed above
  return { payload: payload as unknown as BasePayload, mocks: payload }
}

describe('rebuildReferenceIndex', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reads the newest version of drafted collections and globals, as the save-time sync does', async () => {
    const { payload, mocks } = makePayload()

    await rebuildReferenceIndex(payload)

    expect(mocks.find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: CollectionSlug.Pages, draft: true }),
    )
    expect(mocks.find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: CollectionSlug.MediaImages, draft: false }),
    )
    expect(mocks.findGlobal).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'site-settings', draft: true }),
    )
  })

  it('skips untracked collections and walks every page', async () => {
    const { payload, mocks } = makePayload()

    const result = await rebuildReferenceIndex(payload)

    const scanned = mocks.find.mock.calls.map(([args]) => args.collection)

    expect(scanned).not.toContain(CollectionSlug.DocumentReferences)
    expect(scanned.filter((slug) => slug === CollectionSlug.MediaImages)).toHaveLength(2)
    expect(result.documents).toBe(3)
  })

  it('deletes only the rows older than the run, after every source was rewritten', async () => {
    const { payload, mocks } = makePayload()

    await rebuildReferenceIndex(payload)

    const lastDelete = mocks.delete.mock.calls.at(-1)?.[0]

    expect(lastDelete).toEqual({
      collection: CollectionSlug.DocumentReferences,
      where: { createdAt: { less_than: NOW.toISOString() } },
    })
    // the per-source replaces never clear the whole table
    expect(mocks.delete).not.toHaveBeenCalledWith(expect.objectContaining({ where: {} }))
  })
})
