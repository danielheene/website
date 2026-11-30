import { getPayload } from 'payload'

import { describe, expect, it, vi } from 'vitest'

import { CollectionSlug } from '@/types/collections'

vi.mock('@payload-config', () => ({
  default: {},
}))

const { fetchResumeJobs } = await import('./fetchResumeJobs')

describe('fetchResumeJobs', () => {
  it('returns the latest position first', async () => {
    const findMock = vi.fn(async () => ({
      docs: [],
    }))

    vi.mocked(getPayload).mockResolvedValueOnce({
      find: findMock,
    } as unknown as Awaited<ReturnType<typeof getPayload>>)

    await fetchResumeJobs('en')

    expect(findMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: CollectionSlug.ResumeJobs,
        sort: '-startDate',
      }),
    )
  })
})

describe('fetchResumeJobs drafts', () => {
  it('filters to published jobs by default', async () => {
    const findMock = vi.fn(async () => ({
      docs: [],
    }))

    vi.mocked(getPayload).mockResolvedValueOnce({
      find: findMock,
    } as unknown as Awaited<ReturnType<typeof getPayload>>)

    await fetchResumeJobs('en')

    expect(findMock).toHaveBeenCalledWith(
      expect.objectContaining({
        draft: false,
        where: { _status: { equals: 'published' } },
      }),
    )
  })

  it('reads the newest versions without the status filter in draft mode', async () => {
    const findMock = vi.fn(async () => ({
      docs: [],
    }))

    vi.mocked(getPayload).mockResolvedValueOnce({
      find: findMock,
    } as unknown as Awaited<ReturnType<typeof getPayload>>)

    await fetchResumeJobs('en', true)

    expect(findMock).toHaveBeenCalledWith(
      expect.objectContaining({
        draft: true,
        where: undefined,
      }),
    )
  })
})
