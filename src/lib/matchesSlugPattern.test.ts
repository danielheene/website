import { describe, expect, it } from 'vitest'

import { matchesSlugPattern } from './matchesSlugPattern'

describe('matchesSlugPattern', () => {
  it('matches a literal pattern exactly', () => {
    expect(matchesSlugPattern('footer-meta-nav', 'footer-meta-nav')).toBe(true)
    expect(matchesSlugPattern('footer-meta-nav-2', 'footer-meta-nav')).toBe(false)
  })

  it('lets a trailing star match any suffix, including none', () => {
    expect(matchesSlugPattern('footer-column-01', 'footer-column-*')).toBe(true)
    expect(matchesSlugPattern('footer-column-', 'footer-column-*')).toBe(true)
    expect(matchesSlugPattern('footer-meta-nav', 'footer-column-*')).toBe(false)
  })

  it('handles stars at the start and in the middle', () => {
    expect(matchesSlugPattern('header-navigation', '*-navigation')).toBe(true)
    expect(matchesSlugPattern('footer-column-01', 'footer-*-01')).toBe(true)
    expect(matchesSlugPattern('footer-01', 'footer-*-01')).toBe(false)
  })

  it('treats regex characters as literal', () => {
    expect(matchesSlugPattern('a.b', 'a.b')).toBe(true)
    expect(matchesSlugPattern('axb', 'a.b')).toBe(false)
  })
})
