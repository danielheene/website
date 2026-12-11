import { getPayload } from 'payload'

import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Every exported Server Action that changes data, spends a paid API or reads
 * private data rejects a caller without a session before doing anything else.
 */

vi.mock('@payload-config', () => ({
  default: {},
}))

const SESSION_ERROR = 'You must be signed in to do this.'

vi.mock('@/lib/actions/requireSession', () => ({
  requireSession: vi.fn(async () => {
    throw new Error(SESSION_ERROR)
  }),
}))

const fetchMock = vi.fn()

beforeEach(() => {
  vi.mocked(getPayload).mockClear()
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('UNSPLASH_ACCESS_KEY', 'test-access-key')
})

const formData = new FormData()
formData.set('file', new File(['x'], 'hero.png', { type: 'image/png' }))
formData.set('kind', 'image')

const ACTIONS: Array<[name: string, call: () => Promise<unknown>]> = [
  ['rescheduleJob', async () => (await import('./rescheduleJob')).rescheduleJob('job-1')],
  [
    'runScheduledJobNow',
    async () => (await import('./runScheduledJobNow')).runScheduledJobNow('job-1'),
  ],
  [
    'cancelScheduledJob',
    async () => (await import('./cancelScheduledJob')).cancelScheduledJob('job-1'),
  ],
  [
    'uploadHeroSlideMedia',
    async () => (await import('@/lib/uploadHeroSlideMedia')).uploadHeroSlideMedia(formData),
  ],
  [
    'importPhoto',
    async () => (await import('@/lib/unsplash/importPhoto')).importPhoto({ photoId: 'abc' }),
  ],
  [
    'searchPhotos',
    async () =>
      (await import('@/lib/unsplash/searchPhotos')).searchPhotos({ query: 'sea', page: 1 }),
  ],
  [
    'renderTemplate',
    async () => (await import('@/lib/renderTemplate')).renderTemplate({ template: '{email}' }),
  ],
  [
    'generateMetaTitle',
    async () => (await import('@/lib/generateMetaTitle')).generateMetaTitle('Title'),
  ],
]

describe('Server Action session guard', () => {
  it.each(ACTIONS)('%s rejects without a session and does no work', async (_name, call) => {
    await expect(call()).rejects.toThrow(SESSION_ERROR)
    expect(getPayload).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
