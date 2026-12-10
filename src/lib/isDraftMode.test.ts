import { draftMode } from 'next/headers'

import { describe, expect, it, vi } from 'vitest'

import { isDraftMode } from './isDraftMode'

vi.mock('next/headers', () => ({
  draftMode: vi.fn(),
}))

describe('isDraftMode', () => {
  it('reports the request’s draft mode', async () => {
    vi.mocked(draftMode).mockResolvedValueOnce({ isEnabled: true } as Awaited<
      ReturnType<typeof draftMode>
    >)

    await expect(isDraftMode()).resolves.toBe(true)
  })

  it('is false outside a request', async () => {
    vi.mocked(draftMode).mockRejectedValueOnce(new Error('outside a request scope'))

    await expect(isDraftMode()).resolves.toBe(false)
  })
})
