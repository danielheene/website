import { describe, expect, it } from 'vitest'

import { barMetrics, fitBarCount, fitPeaks, placeholderPeaks } from './waveform'

describe('barMetrics', () => {
  it('rounds the rem sizes to whole px', () => {
    expect(barMetrics(16)).toEqual({ bar: 3, gap: 5 })
    expect(barMetrics(21)).toEqual({ bar: 4, gap: 7 })
  })
})

describe('fitBarCount', () => {
  it('fits n bars in n * bar + (n - 1) * gap px', () => {
    expect(fitBarCount(3 * 30 + 5 * 29, 3, 5)).toBe(30)
    expect(fitBarCount(3 * 30 + 5 * 29 - 1, 3, 5)).toBe(29)
  })

  it('never drops below the minimum', () => {
    expect(fitBarCount(0, 3, 5)).toBe(8)
  })
})

describe('fitPeaks', () => {
  it('merges neighbours down, keeping the loudest', () => {
    expect(fitPeaks([0.2, 0.9, 0.4, 0.5], 2)).toEqual([0.9, 0.5])
  })

  it('repeats peaks when there are fewer than bars', () => {
    expect(fitPeaks([0.5, 1], 4)).toEqual([0.5, 0.5, 1, 1])
  })

  it('keeps silence visible and clamps to 1', () => {
    expect(fitPeaks([0, 2], 2)).toEqual([0.12, 1])
  })

  it('returns no bars for no peaks', () => {
    expect(fitPeaks([], 10)).toEqual([])
  })
})

describe('placeholderPeaks', () => {
  it('is deterministic per seed', () => {
    expect(placeholderPeaks('a.mp3', 20)).toEqual(placeholderPeaks('a.mp3', 20))
    expect(placeholderPeaks('a.mp3', 20)).not.toEqual(placeholderPeaks('b.mp3', 20))
  })

  it('keeps each bar when the count changes', () => {
    expect(placeholderPeaks('a.mp3', 40).slice(0, 20)).toEqual(placeholderPeaks('a.mp3', 20))
  })

  // regression: unrounded `Math.sin` output differed between Node and Chrome (hydration mismatch)
  it('rounds every bar to three decimals', () => {
    for (const peak of placeholderPeaks('a.mp3', 200)) {
      expect(Math.round(peak * 1000) / 1000).toBe(peak)
    }
  })

  it('stays within (0, 1]', () => {
    for (const peak of placeholderPeaks('a.mp3', 200)) {
      expect(peak).toBeGreaterThan(0)
      expect(peak).toBeLessThanOrEqual(1)
    }
  })
})
