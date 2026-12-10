import { describe, expect, it } from 'vitest'

import { isEditorState } from './isEditorState'

describe('isEditorState', () => {
  it('accepts a root with children', () => {
    expect(isEditorState({ root: { type: 'root', children: [] } })).toBe(true)
  })

  it.each([null, 'text', 1, [], {}, { root: null }, { root: {} }, { root: { children: {} } }])(
    'rejects %j',
    (value) => {
      expect(isEditorState(value)).toBe(false)
    },
  )
})
