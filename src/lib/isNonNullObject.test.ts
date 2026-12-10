import { describe, expect, it } from 'vitest'

import { isNonNullObject } from './isNonNullObject'

describe('isNonNullObject', () => {
  it.each([{}, [], new Date()])('accepts %j', (value) => {
    expect(isNonNullObject(value)).toBe(true)
  })

  it.each([null, undefined, 'text', 1, true, () => {}])('rejects %j', (value) => {
    expect(isNonNullObject(value)).toBe(false)
  })
})
