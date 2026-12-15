import type { Block } from 'payload'

import { LinkGroupField } from '@/fields/LinkGroup'
import { BlockGroup, BlockSlug } from '@/types/blocks'

/** Links that belong to one document only; a list shared by several documents is a nav menu. */
export const SidebarLinksBlock: Block = {
  slug: BlockSlug.SidebarLinks,
  interfaceName: BlockSlug.SidebarLinks,
  labels: {
    singular: 'Links',
    plural: 'Links',
  },
  admin: {
    group: BlockGroup.Sidebar,
    disableBlockName: true,
    images: {
      thumbnail: '/payload/blocks/general-link-group-thumbnail.svg',
      icon: '/payload/blocks/general-link-group-icon.svg',
    },
  },
  fields: [
    {
      type: 'text',
      name: 'title',
      required: true,
      defaultValue: 'Links',
      admin: {
        description: 'Heading shown above the links.',
      },
    },
    LinkGroupField({
      overrides: {
        minRows: 1,
      },
    }),
  ],
}
