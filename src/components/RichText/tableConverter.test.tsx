import { renderToStaticMarkup } from 'react-dom/server'
import { convertLexicalNodesToJSX, defaultJSXConverters } from '@payloadcms/richtext-lexical/react'

import { describe, expect, it } from 'vitest'

import { table } from '@/lib/seed/lexical'

import { tableConverter } from './tableConverter'

// oxlint-disable-next-line typescript/no-explicit-any -- converter args are structurally typed against internal Lexical node unions
type ConverterArgs = any

const renderNode = (node: unknown): string =>
  renderToStaticMarkup(
    convertLexicalNodesToJSX({
      converters: { ...defaultJSXConverters, ...tableConverter },
      nodes: [node],
      parent: { type: 'root', children: [], parent: undefined },
    } as ConverterArgs) as ConverterArgs,
  )

describe('tableConverter', () => {
  it('moves the header row into a thead and renders plain elements', () => {
    expect(
      renderNode(
        table([
          ['Feature', 'Status'],
          ['Tables', 'Done'],
        ]),
      ),
    ).toBe(
      '<table><thead><tr><th scope="col"><p>Feature</p></th><th scope="col"><p>Status</p></th></tr>' +
        '</thead><tbody><tr><td><p>Tables</p></td><td><p>Done</p></td></tr></tbody></table>',
    )
  })

  it('renders a header column as row headers in the body', () => {
    expect(
      renderNode(
        table(
          [
            ['Key', 'A'],
            ['Row', '1'],
          ],
          { headerColumn: true },
        ),
      ),
    ).toBe(
      '<table><thead><tr><th scope="col"><p>Key</p></th><th scope="col"><p>A</p></th></tr></thead>' +
        '<tbody><tr><th scope="row"><p>Row</p></th><td><p>1</p></td></tr></tbody></table>',
    )
  })

  it('leaves out the thead without header rows', () => {
    expect(renderNode(table([['a', 'b']], { headerRow: false }))).toBe(
      '<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr></tbody></table>',
    )
  })
})
