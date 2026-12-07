import type { Data, DefaultServerCellComponentProps, TextFieldClient } from 'payload'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'

import { LinkedTitleCell } from '@/components/AdminPanel/LinkedTitleCell'

type TitleCellProps = DefaultServerCellComponentProps<TextFieldClient, string> & {
  viewType?: string
}

/** Keeps the inline editor's single paragraph inline so the cell stays one flowing line. */
const inlineConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  paragraph: ({ node, nodesToJSX }) => (
    <span>
      {nodesToJSX({
        nodes: node.children,
      })}
    </span>
  ),
})

/**
 * Renders the skill's English content instead of the plain-text `title`, so
 * bold passages show in the list view.
 */
export const TitleCell = ({ rowData, collectionSlug, link, linkURL, viewType }: TitleCellProps) => {
  // SAFETY: `content` is a localized rich text group (BilingualRichTextField), so `en` holds editor state
  const content = (
    rowData.content as
      | {
          en?: SerializedEditorState
        }
      | undefined
  )?.en

  return (
    <LinkedTitleCell
      title={
        content ? (
          <RichText data={content} converters={inlineConverters} disableContainer />
        ) : (
          '<No Content>'
        )
      }
      // SAFETY: plain JSON of the row, which crosses the server/client boundary and reaches `onSelect`
      rowData={JSON.parse(JSON.stringify(rowData)) as Data}
      collectionSlug={collectionSlug}
      link={link}
      linkURL={linkURL}
      viewType={viewType}
    />
  )
}

export default TitleCell
