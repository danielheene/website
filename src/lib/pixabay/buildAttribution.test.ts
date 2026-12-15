import { describe, expect, it } from 'vitest'

import { buildPixabayAttribution } from './buildAttribution'

describe('buildPixabayAttribution', () => {
  it('credits the contributor and Pixabay under the Pixabay Content License', () => {
    expect(buildPixabayAttribution({ user: 'Jane Doe', userId: 42 })).toEqual({
      authorName: 'Jane Doe',
      authorURL: 'https://pixabay.com/users/Jane%20Doe-42/',
      studioName: 'Pixabay',
      studioURL: 'https://pixabay.com/',
      license: 'pixabay',
    })
  })
})
