import { CollectionConfig } from 'payload'

import { SINGLE_VERSION_DRAFTS } from '@/collections/shared/singleVersionDrafts'
import { LinkField } from '@/fields/Link'
import { ProtectedField } from '@/fields/Protected'
import { SlugField } from '@/fields/Slug'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { authenticatedUnprotected } from '@/lib/access/authenticatedUnprotected'
import { protectedDocumentHooks } from '@/lib/payloadHooks/protectedDocumentHooks'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { revalidateDeletedNavMenu, revalidateNavMenu } from './hooks/revalidateNavMenu'

const protectedHooks = protectedDocumentHooks(CollectionSlug.NavMenus)

export const NavMenus: CollectionConfig<CollectionSlug['NavMenus']> = {
  slug: CollectionSlug.NavMenus,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M3 18v-2h18v2zm0-5v-2h18v2zm0-5V6h18v2z"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Navigation Menu',
    plural: 'Navigation Menus',
  },
  defaultPopulate: {
    slug: true,
    title: true,
    description: true,
  },
  defaultSort: ['slug'],
  disableDuplicate: true,
  disableBulkDelete: true,
  disableBulkEdit: true,
  admin: {
    group: AdminGroup.Settings,
    useAsTitle: 'title',
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
    defaultColumns: ['description', 'slug', 'title', 'status'],
    listSearchableFields: ['description', 'slug', 'title', 'status'],
    disableCopyToLocale: true,
  },
  typescript: {
    interface: 'NavMenu',
  },
  access: {
    create: authenticated,
    delete: authenticatedUnprotected,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  hooks: {
    beforeChange: [protectedHooks.beforeChange],
    beforeDelete: [protectedHooks.beforeDelete],
    afterChange: [revalidateNavMenu],
    afterDelete: [revalidateDeletedNavMenu],
  },
  fields: [
    /* -------------- Sidebar Content -------------- */
    ProtectedField(),
    SlugField({
      overrides: {
        admin: {
          readOnly: true,
        },
      },
    }),
    {
      type: 'textarea',
      name: 'description',
      admin: {
        position: 'sidebar',
        rows: 5,
        description:
          "This field servers as description for the admin panel and won't be visible in the frontend.",
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
        className: '',
      },
    },

    /* -------------- Main  Content -------------- */
    TitleField({
      overrides: {
        admin: {
          description: 'This value will either get rendered as heading or aria label',
        },
      },
    }),
    {
      type: 'array',
      name: 'entries',
      labels: {
        singular: 'Entry',
        plural: 'Entries',
      },
      admin: {
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
        disableBulkEdit: true,
        isSortable: true,
        components: {
          Label: false,
        },
      },
      hooks: {
        afterRead: [({ value = [] }) => value],
      },
      interfaceName: 'NavEntries',
      fields: [...LinkField().fields],
    },
  ],
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
