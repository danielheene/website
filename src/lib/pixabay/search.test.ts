import { beforeEach, describe, expect, it, vi } from 'vitest'

// signed in: sessionGuard.test.ts covers the rejection
vi.mock('@/lib/actions/requireSession', () => ({
  requireSession: vi.fn(async () => undefined),
}))

const requestPixabay = vi.fn<(endpoint: string, params: Record<string, string>) => unknown>()

vi.mock('./client', () => ({
  PIXABAY_MAX_QUERY_LENGTH: 100,
  requestPixabay: (endpoint: string, params: Record<string, string>) =>
    requestPixabay(endpoint, params),
}))

const { searchPixabayImages, searchPixabayVideos } = await import('./search')

beforeEach(() => {
  requestPixabay.mockReset()
})

describe('searchPixabayImages', () => {
  it('searches safely, 20 per page, and trims the hits', async () => {
    requestPixabay.mockResolvedValue({
      total: 900,
      totalHits: 500,
      hits: [
        {
          id: 1,
          tags: 'mountain, sunset',
          user: 'Jane',
          user_id: 2,
          webformatURL: 'https://pixabay.com/get/abc_640.jpg',
        },
      ],
    })

    const result = await searchPixabayImages({ query: `  ${'a'.repeat(120)} `, page: 2 })

    expect(requestPixabay).toHaveBeenCalledWith('images', {
      q: 'a'.repeat(100),
      page: '2',
      per_page: '20',
      safesearch: 'true',
    })
    expect(result).toEqual({
      total: 900,
      totalPages: 25,
      results: [
        {
          id: '1',
          thumbUrl: 'https://pixabay.com/get/abc_340.jpg',
          description: 'mountain',
          userName: 'Jane',
        },
      ],
    })
  })
})

describe('searchPixabayVideos', () => {
  it("returns each video's poster and duration", async () => {
    requestPixabay.mockResolvedValue({
      total: 1,
      totalHits: 1,
      hits: [
        {
          id: 3,
          tags: 'sea',
          user: 'Joe',
          user_id: 4,
          duration: 75,
          videos: { tiny: { thumbnail: 'https://cdn.pixabay.com/video/tiny.jpg' } },
        },
      ],
    })

    const result = await searchPixabayVideos({ query: 'sea', page: 1 })

    expect(requestPixabay.mock.calls[0]?.[0]).toBe('videos')
    expect(result.results).toEqual([
      {
        id: '3',
        thumbUrl: 'https://cdn.pixabay.com/video/tiny.jpg',
        description: 'sea',
        userName: 'Joe',
        duration: 75,
      },
    ])
  })
})
