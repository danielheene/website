import { View } from '@react-pdf/renderer'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

import { textStyles } from '@/pdf/constants'
import { lexicalToJSX } from '@/pdf/lib/lexicalToJSX'

// a View, not a Text: each paragraph is its own Text, which inherits the introduction's text style
export const Introduction = ({ content }: { content: SerializedEditorState }) => (
  <View style={{ ...textStyles.introduction, gap: 6 }}>{lexicalToJSX(content)}</View>
)
