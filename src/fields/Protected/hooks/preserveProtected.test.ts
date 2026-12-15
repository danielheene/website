import { describe, expect, it } from 'vitest'

import { preserveProtected } from './preserveProtected'

const run = (args: { operation?: string; previousValue?: unknown; value?: unknown }) =>
  preserveProtected(args as never)

describe('preserveProtected', () => {
  it('keeps a protected document protected when an update tries to clear it', () => {
    expect(
      run({
        operation: 'update',
        previousValue: true,
        value: false,
      }),
    ).toBe(true)
  })

  it('keeps a protected document protected when an update leaves the value out', () => {
    expect(
      run({
        operation: 'update',
        previousValue: true,
        value: undefined,
      }),
    ).toBe(true)
  })

  it('lets an update protect an unprotected document', () => {
    expect(
      run({
        operation: 'update',
        previousValue: false,
        value: true,
      }),
    ).toBe(true)
  })

  it('keeps an unprotected document unprotected without an incoming value', () => {
    expect(
      run({
        operation: 'update',
        previousValue: false,
        value: undefined,
      }),
    ).toBe(false)
  })

  it('lets a create request protect a new document', () => {
    expect(
      run({
        operation: 'create',
        value: true,
      }),
    ).toBe(true)
  })

  it('defaults to unprotected on create', () => {
    expect(
      run({
        operation: 'create',
        value: undefined,
      }),
    ).toBe(false)
  })

  it('always returns a boolean so the required field never receives undefined', () => {
    expect(
      run({
        operation: 'update',
        previousValue: undefined,
        value: undefined,
      }),
    ).toBe(false)
  })
})
