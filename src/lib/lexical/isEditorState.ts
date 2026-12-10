import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

/** Whether a JSON value has the outer shape of a serialized Lexical editor state. */
export const isEditorState = (value: unknown): value is SerializedEditorState => {
  if (typeof value !== 'object' || value === null || !('root' in value)) return false

  const { root } = value

  return (
    typeof root === 'object' && root !== null && 'children' in root && Array.isArray(root.children)
  )
}
