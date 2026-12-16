import type {
  SerializedTableCellNode,
  SerializedTableNode,
  SerializedTableRowNode,
} from '@payloadcms/richtext-lexical'
import type { JSXConverters } from '@payloadcms/richtext-lexical/react'

import { z } from 'zod'

/** Lexical's `TableCellHeaderStates`: a bit mask, a corner cell has both bits. */
const HEADER_ROW = 1
const HEADER_COLUMN = 2

const hasHeaderBit = (headerState: null | number | undefined, bit: number) =>
  // oxlint-disable-next-line no-bitwise -- headerState is Lexical's bit mask
  ((headerState ?? 0) & bit) !== 0

// a table's children are typed as any Lexical node; a row only needs its cells' header states
const TableRow = z.object({
  children: z.array(z.object({ headerState: z.number().nullish() })),
})

const isHeaderRow = (row: undefined | z.infer<typeof TableRow>) =>
  row !== undefined &&
  row.children.length > 0 &&
  row.children.every((cell) => hasHeaderBit(cell.headerState, HEADER_ROW))

const span = (value: null | number | undefined) => (value && value > 1 ? value : undefined)

/**
 * Plain table markup, styled by the prose CSS alone: Payload's converter puts every row in a
 * `tbody`, wraps the table in a `div` and sets inline borders and padding on each cell.
 * Leading rows whose cells are all row headers become the `thead`.
 */
export const tableConverter: JSXConverters<
  SerializedTableCellNode | SerializedTableNode | SerializedTableRowNode
> = {
  table: ({ node, nodesToJSX }) => {
    const headerRowCount = node.children.findIndex(
      (row) => !isHeaderRow(TableRow.safeParse(row).data),
    )

    const splitAt = headerRowCount === -1 ? node.children.length : headerRowCount
    const head = node.children.slice(0, splitAt)
    const body = node.children.slice(splitAt)

    return (
      <table>
        {head.length > 0 && <thead>{nodesToJSX({ nodes: head })}</thead>}
        {body.length > 0 && <tbody>{nodesToJSX({ nodes: body })}</tbody>}
      </table>
    )
  },
  tablerow: ({ node, nodesToJSX }) => <tr>{nodesToJSX({ nodes: node.children })}</tr>,
  tablecell: ({ node, nodesToJSX }) => {
    const children = nodesToJSX({ nodes: node.children })
    const colSpan = span(node.colSpan)
    const rowSpan = span(node.rowSpan)

    if (hasHeaderBit(node.headerState, HEADER_ROW)) {
      return (
        <th colSpan={colSpan} rowSpan={rowSpan} scope="col">
          {children}
        </th>
      )
    }

    if (hasHeaderBit(node.headerState, HEADER_COLUMN)) {
      return (
        <th colSpan={colSpan} rowSpan={rowSpan} scope="row">
          {children}
        </th>
      )
    }

    return (
      <td colSpan={colSpan} rowSpan={rowSpan}>
        {children}
      </td>
    )
  },
}
