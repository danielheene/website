import { describe, expect, it } from 'vitest'

import { fitBarCount } from './VoiceMessageBubble'

describe('fitBarCount', () => {
  it('fits bars of 2px with at least 4px between them at 16px root size', () => {
    // n bars need 2n + 4(n - 1) px
    expect(fitBarCount(176, 16)).toBe(30)
    expect(fitBarCount(175, 16)).toBe(29)
  })

  it('scales with the root font size', () => {
    expect(fitBarCount(352, 32)).toBe(30)
  })

  it('never drops below the minimum', () => {
    expect(fitBarCount(0, 16)).toBe(8)
  })
})
