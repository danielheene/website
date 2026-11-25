import { CollectionConfig } from 'payload'

import { SINGLE_VERSION_DRAFTS } from '@/collections/shared/singleVersionDrafts'
import { LinkField } from '@/fields/Link'
import { ProtectedField } from '@/fields/Protected'
import { SlugField } from '@/fields/Slug'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { AdminGroup } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { revalidateDeletedNavMenu, revalidateNavMenu } from './hooks/revalidateNavMenu'

export const NavMenus: CollectionConfig<CollectionSlug['NavMenus']> = {
  slug: CollectionSlug.NavMenus,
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
  indexes: [
    {
      fields: ['slug'],
      unique: true,
    },
  ],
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
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  hooks: {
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
        access: {
          update: ({ doc }) => {
            return !doc?.protected
          },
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
