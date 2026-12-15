import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const cacheGet = vi.fn<(key: string) => Promise<unknown>>()
const cacheSet = vi.fn<(key: string, value: unknown, ttl?: number) => Promise<void>>()

vi.mock('@/lib/RedisHandler', () => ({
  get: (key: string) => cacheGet(key),
  set: (key: string, value: unknown, ttl?: number) => cacheSet(key, value, ttl),
}))

const fetchMock = vi.fn<(url: URL | string) => Promise<Response>>()

const { downloadPixabayFile, fetchPixabayHit, requestPixabay } = await import('./client')

const body = { total: 1, totalHits: 1, hits: [{ id: 7 }] }

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('PIXABAY_API_KEY', 'test-api-key')
  cacheGet.mockResolvedValue(null)
  cacheSet.mockResolvedValue(undefined)
  fetchMock.mockResolvedValue(Response.json(body))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  fetchMock.mockReset()
  cacheGet.mockReset()
  cacheSet.mockReset()
})

describe('requestPixabay', () => {
  it('sends the key and params, and caches the response for 24 hours without the key', async () => {
    await expect(requestPixabay('videos', { q: 'sea', page: '1' })).resolves.toEqual(body)

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(url.origin + url.pathname).toBe('https://pixabay.com/api/videos/')
    expect(url.searchParams.get('key')).toBe('test-api-key')
    expect(url.searchParams.get('q')).toBe('sea')

    expect(cacheSet).toHaveBeenCalledWith('pixabay:videos:page=1&q=sea', body, 24 * 60 * 60)
  })

  it('answers a cached request from the cache, whatever the param order', async () => {
    cacheGet.mockResolvedValue(body)

    await expect(requestPixabay('images', { q: 'sea', page: '1' })).resolves.toEqual(body)

    expect(cacheGet).toHaveBeenCalledWith('pixabay:images:page=1&q=sea')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('still searches when the cache is unreachable', async () => {
    cacheGet.mockRejectedValue(new Error('down'))
    cacheSet.mockRejectedValue(new Error('down'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await expect(requestPixabay('images', { q: 'sea' })).resolves.toEqual(body)
  })

  it('reports the rate limit with the seconds until it resets', async () => {
    fetchMock.mockResolvedValue(
      new Response('API rate limit exceeded', {
        status: 429,
        headers: { 'X-RateLimit-Reset': '42' },
      }),
    )

    await expect(requestPixabay('images', { q: 'sea' })).rejects.toThrow(/Try again in 42 seconds/)
    expect(cacheSet).not.toHaveBeenCalled()
  })

  it("passes on Pixabay's plain-text error", async () => {
    fetchMock.mockResolvedValue(new Response('[ERROR 400] "key" is invalid.', { status: 400 }))

    await expect(requestPixabay('images', { q: 'sea' })).rejects.toThrow(/"key" is invalid/)
  })

  it('throws without PIXABAY_API_KEY and requests nothing', async () => {
    vi.stubEnv('PIXABAY_API_KEY', '')

    await expect(requestPixabay('images', { q: 'sea' })).rejects.toThrow(/PIXABAY_API_KEY/)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('fetchPixabayHit', () => {
  it('looks a hit up by id', async () => {
    await expect(fetchPixabayHit('images', '7')).resolves.toEqual({ id: 7 })
    expect(new URL(String(fetchMock.mock.calls[0]?.[0])).searchParams.get('id')).toBe('7')
  })

  it('throws when Pixabay has no such hit', async () => {
    fetchMock.mockResolvedValue(Response.json({ total: 0, totalHits: 0, hits: [] }))

    await expect(fetchPixabayHit('videos', '7')).rejects.toThrow(/no video 7/)
  })

  it('rejects an id that is not numeric', async () => {
    await expect(fetchPixabayHit('images', '7&q=x')).rejects.toThrow(/Invalid Pixabay id/)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('downloadPixabayFile', () => {
  it("downloads from Pixabay's hosts with the served type", async () => {
    fetchMock.mockResolvedValue(
      new Response(new Uint8Array([1, 2]), { headers: { 'content-type': 'image/png' } }),
    )

    const file = await downloadPixabayFile('https://cdn.pixabay.com/photo/a.png', 'image/jpeg')

    expect(file.mimetype).toBe('image/png')
    expect([...file.data]).toEqual([1, 2])
  })

  it('refuses any other host', async () => {
    await expect(downloadPixabayFile('https://evil.example/a.png', 'image/jpeg')).rejects.toThrow(
      /Refusing/,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
