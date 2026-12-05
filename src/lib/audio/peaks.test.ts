import { describe, expect, it } from 'vitest'

import { createPeakAccumulator, mixDown } from './peaks'

const constant = (value: number, length: number) => new Float32Array(length).fill(value)

describe('createPeakAccumulator', () => {
  it('measures each slice and scales the loudest to 1', () => {
    const peaks = createPeakAccumulator(2, 2)

    peaks.add(constant(0.5, 10), 0, 10)
    peaks.add(constant(0.25, 10), 1, 10)

    expect(peaks.result()).toEqual([1, 0.5])
  })

  it('places samples by time across chunk boundaries', () => {
    const peaks = createPeakAccumulator(4, 4)

    // one chunk covering the last two seconds only
    peaks.add(constant(0.8, 20), 2, 10)

    expect(peaks.result()).toEqual([0, 0, 1, 1])
  })

  it('returns zeros for silence instead of dividing by zero', () => {
    const peaks = createPeakAccumulator(1, 3)

    peaks.add(constant(0, 30), 0, 30)

    expect(peaks.result()).toEqual([0, 0, 0])
  })

  it('keeps samples past the measured duration in the last slice', () => {
    const peaks = createPeakAccumulator(1, 2)

    peaks.add(constant(0.5, 15), 0, 10)

    expect(peaks.result()).toHaveLength(2)
    expect(peaks.result()[1]).toBe(1)
  })
})

describe('mixDown', () => {
  it('averages the channels', () => {
    expect([...mixDown([constant(1, 2), constant(0, 2)])]).toEqual([0.5, 0.5])
  })

  it('passes a mono plane through', () => {
    const plane = constant(0.3, 3)

    expect(mixDown([plane])).toBe(plane)
  })
})
