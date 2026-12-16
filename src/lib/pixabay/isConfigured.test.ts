import { afterEach, describe, expect, it, vi } from 'vitest'

import { isPixabayConfigured } from './isConfigured'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('isPixabayConfigured', () => {
  it('returns false when PIXABAY_API_KEY is unset', async () => {
    vi.stubEnv('PIXABAY_API_KEY', '')
    expect(await isPixabayConfigured()).toBe(false)
  })

  it('returns true when PIXABAY_API_KEY is set', async () => {
    vi.stubEnv('PIXABAY_API_KEY', 'key-value')
    expect(await isPixabayConfigured()).toBe(true)
  })
})
