import { describe, expect, it } from 'vitest'

import { skillTagIds } from './skillTagIds'

describe('skillTagIds', () => {
  it('reads ids from unpopulated and populated relations alike', () => {
    expect(
      skillTagIds({
        skillTags: [{ value: 'a' }, { value: { id: 'b' } }],
      }),
    ).toEqual(['a', 'b'])
  })

  it('returns no ids for a missing document or field', () => {
    expect(skillTagIds(undefined)).toEqual([])
    expect(skillTagIds({ skillTags: null })).toEqual([])
  })
})
