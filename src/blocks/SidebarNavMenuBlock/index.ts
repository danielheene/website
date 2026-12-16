import type { Block } from 'payload'

import {
  FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX,
  HEADER_NAVIGATION_SLUG,
  META_NAVIGATION_SLUG,
} from '@/collections/NavMenus/constants'
import { BlockGroup, BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'

/** A navigation menu shared by several documents, e.g. every post of a series. */
export const SidebarNavMenuBlock: Block = {
  slug: BlockSlug.SidebarNavMenu,
  interfaceName: BlockSlug.SidebarNavMenu,
  labels: {
    singular: 'Navigation Menu',
    plural: 'Navigation Menus',
  },
  admin: {
    group: BlockGroup.Sidebar,
    disableBlockName: true,
  },
  fields: [
    {
      type: 'relationship',
      name: 'menu',
      relationTo: CollectionSlug.NavMenus,
      required: true,
      // The site's own menus render in the header and footer, never in a sidebar
      filterOptions: {
        and: [
          { slug: { not_in: [HEADER_NAVIGATION_SLUG, META_NAVIGATION_SLUG] } },
          { slug: { not_like: FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX } },
        ],
      },
    },
    {
      type: 'text',
      name: 'title',
      admin: {
        description: "Heading shown above the menu. Leave empty to use the menu's title.",
      },
    },
  ],
}
