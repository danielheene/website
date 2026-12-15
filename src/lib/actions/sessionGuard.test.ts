import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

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
  vi.stubEnv('PIXABAY_API_KEY', 'test-api-key')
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
    'searchPixabayImages',
    async () =>
      (await import('@/lib/pixabay/search')).searchPixabayImages({ query: 'sea', page: 1 }),
  ],
  [
    'searchPixabayVideos',
    async () =>
      (await import('@/lib/pixabay/search')).searchPixabayVideos({ query: 'sea', page: 1 }),
  ],
  [
    'importPixabayImage',
    async () => (await import('@/lib/pixabay/import')).importPixabayImage({ id: '1' }),
  ],
  [
    'importPixabayVideo',
    async () => (await import('@/lib/pixabay/import')).importPixabayVideo({ id: '1' }),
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

const SRC = path.resolve(import.meta.dirname, '../..')

/** Code that Payload runs in a job or a lifecycle hook, where no session exists. */
const SESSIONLESS_DIRS = ['jobs-queue/handlers', 'lib/payloadHooks']

const sourceFiles = (dir: string): string[] =>
  readdirSync(path.join(SRC, dir), {
    recursive: true,
    encoding: 'utf8',
  }).flatMap((file) =>
    /\.tsx?$/.test(file) && !file.includes('.test.') ? [path.join(dir, file)] : [],
  )

/** The `@/` imports of a file that resolve to a module calling `requireSession()`. */
const guardedImports = (file: string): string[] =>
  [...readFileSync(path.join(SRC, file), 'utf8').matchAll(/from '@\/([^']+)'/g)].flatMap(
    ([, specifier]) => {
      const target = ['.ts', '.tsx', '/index.ts']
        .map((extension) => path.join(SRC, `${specifier}${extension}`))
        .find((candidate) => existsSync(candidate))

      return target && readFileSync(target, 'utf8').includes('requireSession()')
        ? [`@/${specifier}`]
        : []
    },
  )

describe('code without a session', () => {
  // A guarded action throws there; import its `.core` module or plain helper instead.
  it.each(SESSIONLESS_DIRS.flatMap(sourceFiles))('%s imports no guarded action', (file) => {
    expect(guardedImports(file)).toEqual([])
  })
})
