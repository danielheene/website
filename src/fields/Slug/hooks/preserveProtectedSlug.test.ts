import { describe, expect, it } from 'vitest'

import { preserveProtectedSlug } from './preserveProtectedSlug'

const run = (args: {
  operation?: string
  originalDoc?: Record<string, unknown>
  previousValue?: unknown
  value?: unknown
}) => preserveProtectedSlug('protected')(args as never)

describe('preserveProtectedSlug', () => {
  it('keeps the slug of a protected document when an update changes it', () => {
    expect(
      run({
        operation: 'update',
        originalDoc: {
          protected: true,
        },
        previousValue: 'resume',
        value: 'cv',
      }),
    ).toBe('resume')
  })

  it('keeps the slug of a protected document when an update clears it', () => {
    expect(
      run({
        operation: 'update',
        originalDoc: {
          protected: true,
        },
        previousValue: 'resume',
        value: '',
      }),
    ).toBe('resume')
  })

  it('lets a protected document without a slug get one', () => {
    expect(
      run({
        operation: 'update',
        originalDoc: {
          protected: true,
        },
        previousValue: '',
        value: 'resume',
      }),
    ).toBe('resume')
  })

  it('lets an unprotected document change its slug', () => {
    expect(
      run({
        operation: 'update',
        originalDoc: {
          protected: false,
        },
        previousValue: 'about',
        value: 'about-me',
      }),
    ).toBe('about-me')
  })

  it('takes the incoming slug on create', () => {
    expect(
      run({
        operation: 'create',
        previousValue: undefined,
        value: 'resume',
      }),
    ).toBe('resume')
  })

  it('reads the flag from the configured field', () => {
    expect(
      preserveProtectedSlug('locked')({
        operation: 'update',
        originalDoc: {
          locked: true,
        },
        previousValue: 'resume',
        value: 'cv',
      } as never),
    ).toBe('resume')
  })
})
