import { describe, expect, it, vi } from 'vitest'

import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { GlobalSlug } from '@/types/globals'

import { revalidateDocument } from './revalidateDocument'

vi.mock('@payload-config', () => ({
  default: {},
}))

vi.mock('@/lib/revalidation/revalidateCache', () => ({
  revalidateCache: vi.fn(async () => true),
}))

type HookArgs = Parameters<typeof revalidateDocument>[0]

describe('SettingsGlobalUser revalidateDocument', () => {
  it('clears the user settings tag', async () => {
    // SAFETY: the hook reads only doc and context
    await revalidateDocument({ doc: {}, context: {} } as unknown as HookArgs)

    expect(revalidateCache).toHaveBeenCalledWith({ tags: [GlobalSlug.GlobalUserSettings] })
  })
})
