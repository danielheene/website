import { describe, expect, it } from 'vitest'

import {
  dunsCodec,
  formatBusinessId,
  normalizeBusinessId,
  taxNumberCodec,
  validateBusinessId,
  vatIdCodec,
} from './businessIdentifiers'

describe('vatIdCodec', () => {
  it('decodes typed input to the compact, uppercase form', () => {
    expect(vatIdCodec.decode('de 123.456-789')).toBe('DE123456789')
  })

  it('encodes the compact form with a space after the country prefix', () => {
    expect(vatIdCodec.encode('DE123456789')).toBe('DE 123456789')
  })

  it('rejects a value without a country prefix', () => {
    expect(vatIdCodec.safeDecode('123456789').success).toBe(false)
  })
})

describe('dunsCodec', () => {
  it('decodes any grouping to nine digits', () => {
    expect(dunsCodec.decode('12-34-56789')).toBe('123456789')
  })

  it('encodes nine digits in the 2-3-4 grouping', () => {
    expect(dunsCodec.encode('123456789')).toBe('12-345-6789')
  })

  it('rejects a number with the wrong length', () => {
    expect(dunsCodec.safeDecode('12345678').success).toBe(false)
  })
})

describe('taxNumberCodec', () => {
  it('keeps the slash format and drops whitespace', () => {
    expect(taxNumberCodec.decode(' 123 / 456 / 78901 ')).toBe('123/456/78901')
  })

  it('accepts the 13-digit federal format', () => {
    expect(taxNumberCodec.decode('1121081508150')).toBe('1121081508150')
  })

  it('shows the stored form unchanged', () => {
    expect(taxNumberCodec.encode('123/456/78901')).toBe('123/456/78901')
  })

  it('rejects digits without slashes that are not the federal format', () => {
    expect(taxNumberCodec.safeDecode('12345678901').success).toBe(false)
  })
})

describe('formatBusinessId', () => {
  it('formats a stored value for display', () => {
    expect(formatBusinessId(dunsCodec, '123456789')).toBe('12-345-6789')
  })

  it('formats a value stored before normalization', () => {
    expect(formatBusinessId(vatIdCodec, ' de 123456789 ')).toBe('DE 123456789')
  })

  it('falls back to the trimmed value when it does not decode', () => {
    expect(formatBusinessId(dunsCodec, ' 1234 ')).toBe('1234')
  })

  it('returns undefined for an empty value', () => {
    expect(formatBusinessId(vatIdCodec, '  ')).toBeUndefined()
    expect(formatBusinessId(vatIdCodec, null)).toBeUndefined()
  })
})

describe('normalizeBusinessId', () => {
  it('returns the compact form', () => {
    expect(normalizeBusinessId(dunsCodec, '12-345-6789')).toBe('123456789')
  })

  it('falls back to the trimmed value when it does not decode', () => {
    expect(normalizeBusinessId(vatIdCodec, ' 123 ')).toBe('123')
  })
})

describe('validateBusinessId', () => {
  it('accepts an empty value', () => {
    expect(validateBusinessId(vatIdCodec, '')).toBe(true)
    expect(validateBusinessId(vatIdCodec, undefined)).toBe(true)
  })

  it('accepts a value that decodes', () => {
    expect(validateBusinessId(dunsCodec, '12-345-6789')).toBe(true)
  })

  it('returns the codec message for a value that does not decode', () => {
    expect(validateBusinessId(dunsCodec, '1234')).toBe('Enter a D-U-N-S number with nine digits')
  })
})
