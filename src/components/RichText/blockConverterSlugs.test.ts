import { describe, expect, it } from 'vitest'

import { SERVER_RENDERED_BLOCK_SLUGS } from '@/blocks/serverRenderedBlockSlugs'
import { PAGE_RICHTEXT_EXTRA_BLOCK_SLUGS, RICHTEXT_BLOCK_SLUGS } from '@/blocks/slugs'
import { BlockSlug } from '@/types/blocks'

import { CLIENT_RENDERED_BLOCK_SLUGS } from './blockConverterSlugs'

describe('rich-text block converters', () => {
  it('render every block a rich-text editor offers', () => {
    const rendered = new Set<string>([
      ...CLIENT_RENDERED_BLOCK_SLUGS,
      ...SERVER_RENDERED_BLOCK_SLUGS,
    ])
    // the RichText block's and the custom hero's editors add the two-column block
    const offered = [
      ...RICHTEXT_BLOCK_SLUGS,
      ...PAGE_RICHTEXT_EXTRA_BLOCK_SLUGS,
      BlockSlug.TwoColumnContent,
    ]

    expect(offered.filter((slug) => !rendered.has(slug))).toEqual([])
  })

  it('render each block one way only', () => {
    const server = new Set<string>(SERVER_RENDERED_BLOCK_SLUGS)
    const both = CLIENT_RENDERED_BLOCK_SLUGS.filter((slug) => server.has(slug))

    expect(both).toEqual([])
  })
})
