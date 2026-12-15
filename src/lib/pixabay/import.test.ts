import { beforeEach, describe, expect, it, vi } from 'vitest'

// signed in: sessionGuard.test.ts covers the rejection
vi.mock('@/lib/actions/requireSession', () => ({
  requireSession: vi.fn(async () => undefined),
}))

vi.mock('@payload-config', () => ({
  default: {},
}))

const payloadCreate = vi.fn()

vi.mock('payload', () => ({
  getPayload: async () => ({ create: payloadCreate }),
}))

const fetchPixabayHit = vi.fn<(endpoint: string, id: string) => Promise<unknown>>()
const downloadPixabayFile =
  vi.fn<(url: string, fallback: string) => Promise<{ data: Buffer; mimetype: string }>>()

vi.mock('./client', () => ({
  fetchPixabayHit: (endpoint: string, id: string) => fetchPixabayHit(endpoint, id),
  downloadPixabayFile: (url: string, fallback: string) => downloadPixabayFile(url, fallback),
}))

const { importPixabayImage, importPixabayVideo } = await import('./import')

const data = Buffer.from([1, 2, 3])

beforeEach(() => {
  payloadCreate.mockReset()
  fetchPixabayHit.mockReset()
  downloadPixabayFile.mockReset()
  payloadCreate.mockResolvedValue({ id: 'doc-1', url: '/media/file' })
})

describe('importPixabayImage', () => {
  it('stores the 1280 px image, attributed and flagged, when the key has no full access', async () => {
    fetchPixabayHit.mockResolvedValue({
      id: 5,
      user: 'Jane',
      user_id: 6,
      largeImageURL: 'https://pixabay.com/get/large.png',
    })
    downloadPixabayFile.mockResolvedValue({ data, mimetype: 'image/png' })

    await expect(importPixabayImage({ id: '5' })).resolves.toEqual({
      id: 'doc-1',
      url: '/media/file',
    })

    expect(fetchPixabayHit).toHaveBeenCalledWith('images', '5')
    expect(downloadPixabayFile).toHaveBeenCalledWith(
      'https://pixabay.com/get/large.png',
      'image/jpeg',
    )
    const [args] = payloadCreate.mock.calls[0] ?? []
    expect(args.collection).toBe('images')
    expect(args.data.generatorFlags).toEqual(['pixabay-import'])
    expect(args.data.attribution).toMatchObject({ authorName: 'Jane', license: 'pixabay' })
    expect(args.file).toMatchObject({ name: 'pixabay-5.png', mimetype: 'image/png', size: 3 })
  })

  it('prefers the original when the API key may download it', async () => {
    fetchPixabayHit.mockResolvedValue({
      id: 5,
      user: 'Jane',
      user_id: 6,
      largeImageURL: 'https://pixabay.com/get/large.jpg',
      fullHDURL: 'https://pixabay.com/get/fullhd.jpg',
      imageURL: 'https://pixabay.com/get/original.jpg',
    })
    downloadPixabayFile.mockResolvedValue({ data, mimetype: 'image/jpeg' })

    await importPixabayImage({ id: '5' })

    expect(downloadPixabayFile.mock.calls[0]?.[0]).toBe('https://pixabay.com/get/original.jpg')
    expect(payloadCreate.mock.calls[0]?.[0].file.name).toBe('pixabay-5.jpg')
  })

  it('creates nothing when the download fails', async () => {
    fetchPixabayHit.mockResolvedValue({ id: 5, user: 'Jane', user_id: 6, largeImageURL: 'x' })
    downloadPixabayFile.mockRejectedValue(new Error('Failed to download the Pixabay file (403).'))

    await expect(importPixabayImage({ id: '5' })).rejects.toThrow(/403/)
    expect(payloadCreate).not.toHaveBeenCalled()
  })
})

describe('importPixabayVideo', () => {
  it('stores the medium rendition as an MP4 in the videos collection', async () => {
    fetchPixabayHit.mockResolvedValue({
      id: 8,
      user: 'Joe',
      user_id: 9,
      videos: { medium: { url: 'https://cdn.pixabay.com/video/medium.mp4' } },
    })
    downloadPixabayFile.mockResolvedValue({ data, mimetype: 'video/mp4' })

    await importPixabayVideo({ id: '8' })

    expect(fetchPixabayHit).toHaveBeenCalledWith('videos', '8')
    expect(downloadPixabayFile).toHaveBeenCalledWith(
      'https://cdn.pixabay.com/video/medium.mp4',
      'video/mp4',
    )
    const [args] = payloadCreate.mock.calls[0] ?? []
    expect(args.collection).toBe('videos')
    expect(args.data.generatorFlags).toEqual(['pixabay-import'])
    expect(args.file).toMatchObject({ name: 'pixabay-8.mp4', mimetype: 'video/mp4' })
  })
})
