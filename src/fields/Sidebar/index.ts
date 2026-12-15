import { type BlocksField, deepMerge } from 'payload'

import { SIDEBAR_BLOCK_SLUGS } from '@/blocks/slugs'

type SidebarFieldOverrides = Partial<
  Omit<BlocksField, 'name' | 'type' | 'blocks' | 'blockReferences'>
>

interface SidebarFieldProps {
  overrides?: SidebarFieldOverrides
}

/**
 * The blocks of an article's sidebar, listed below the table of contents. Posts and rich-text
 * pages share it; the table of contents and a post's audio stay automatic.
 */
export const SidebarField = ({ overrides = {} }: SidebarFieldProps = {}): BlocksField =>
  deepMerge<BlocksField, SidebarFieldOverrides>(
    {
      type: 'blocks',
      name: 'sidebar',
      label: false,
      blocks: [],
      blockReferences: SIDEBAR_BLOCK_SLUGS,
      admin: {
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
        disableBulkEdit: true,
      },
    },
    overrides,
  )
