import { beforeEach, describe, expect, it, vi } from 'vitest'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { GlobalSlug } from '@/types/globals'

import { revalidateGlobal } from './revalidateGlobal'

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

type HookArgs = Parameters<ReturnType<typeof revalidateGlobal>>[0]

// SAFETY: the hook reads only doc and context
const run = (context = {}) =>
  revalidateGlobal(GlobalSlug.GlobalUserSettings)({ doc: {}, context } as unknown as HookArgs)

beforeEach(() => {
  vi.mocked(revalidateCache).mockClear()
})

describe('revalidateGlobal', () => {
  it("clears the global's own tag", async () => {
    await run()

    expect(revalidateCache).toHaveBeenCalledWith({ tags: [GlobalSlug.GlobalUserSettings] })
  })

  it('skips the revalidation when asked to', async () => {
    await run({ skipRevalidate: true })

    expect(revalidateCache).not.toHaveBeenCalled()
  })
})
