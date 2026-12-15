import { CollectionConfig } from 'payload'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { RichTextField } from '@/fields/RichText'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/collection'
import { revalidateResumeDataHooks } from '@/lib/payloadHooks/revalidateResumeData'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

export const ResumeProjects: CollectionConfig<CollectionSlug['ResumeProjects']> = {
  slug: CollectionSlug.ResumeProjects,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M5 21q-1.275 0-1.812-1.137t.262-2.113L9 11V5H7V3h10v2h-2v6l5.55 6.75q.8.975.263 2.113T19 21zm2-3h10l-3.4-4h-3.2zm-2 1h14l-6-7.3V5h-2v6.7zm7-7"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Project',
    plural: 'Projects',
  },
  typescript: {
    interface: 'ResumeProjectData',
  },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
    create: authenticated,
    delete: authenticated,
    unlock: authenticated,
  },
  hooks: {
    afterChange: [revalidateResumeDataHooks.afterChange],
    afterDelete: [revalidateResumeDataHooks.afterDelete],
    afterOperation: [generateResumeDocumentHook],
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'scope', '_status'],
    group: AdminGroup.Resume,
    disableCopyToLocale: true,
    pagination: {
      defaultLimit: 50,
      limits: [50, 100],
    },
    components: {
      views: {
        edit: {
          versions: {
            tab: {
              condition: hideVersionsTabForSingleVersion,
            },
          },
        },
      },
    },
  },
  disableBulkEdit: true,
  disableDuplicate: true,
  lockDocuments: false,

  fields: [
    /* -------------- Main  Content -------------- */
    {
      type: 'row',
      fields: [
        {
          type: 'text',
          name: 'scope',
          admin: {
            width: '33%',
          },
        },
        {
          type: 'text',
          name: 'title',
          admin: {
            width: '66%',
          },
        },
      ],
    },
    RichTextField({
      name: 'description',
      editorVariant: 'content',
    }),

    /* -------------- Sidebar Content -------------- */
    {
      type: 'relationship',
      name: 'relatedPost',
      relationTo: [CollectionSlug.BlogPosts],
      admin: {
        appearance: 'select',
        position: 'sidebar',
      },
    },

    {
      type: 'upload',
      name: 'images',
      relationTo: [CollectionSlug.MediaImages],
      hasMany: true,
      admin: {
        position: 'sidebar',
        isSortable: true,
      },
    },

    GeneratorFlagsField(),
  ],
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
