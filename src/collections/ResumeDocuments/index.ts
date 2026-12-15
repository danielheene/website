import { CollectionConfig, JSONField } from 'payload'

import { isString } from 'lodash-es'
import { cn } from 'tailwind-variants'

import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { SectionGroupField } from '@/fields/SectionGroup'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { forbidden } from '@/lib/access/forbidden'
import { generateContentURL } from '@/lib/generateContentURL'
import { routeIndexHooks } from '@/lib/payloadHooks/routeIndexHooks'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { revalidateResumeDocumentHooks } from './hooks/revalidateResumeDocument'

const adminDefaults = {
  allowCreate: false,
  allowEdit: false,
  readOnly: true,
  isSortable: false,
  disableBulkEdit: true,
  disableGroupBy: true,
  disableListFilter: true,
  disableListColumn: true,
}

const codeDefaults = {
  editorOptions: {
    readOnly: true,
    fontFamily: 'var(--font-mono)',
    contextmenu: false,
  } satisfies NonNullable<JSONField['admin']>['editorOptions'],
} satisfies JSONField['admin']

const uploadDefaults = {
  className: cn([
    '[&_.pill]:hidden',
    '[&.read-only_.dropzone]:hidden',
    String.raw`[&.read-only_.upload.upload--has-many\_\_drag]:hidden`,
    String.raw`[&.read-only_.upload-relationship-details\_\_details]:mr-0`,
  ]),
}

const routeIndexHook = routeIndexHooks(CollectionSlug.ResumeDocuments)

export const ResumeDocuments: CollectionConfig<CollectionSlug['ResumeDocuments']> = {
  slug: CollectionSlug.ResumeDocuments,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M7 17h7v-2H7zm0-4h10v-2H7zm0-4h10V7H7zM3 21V3h18v18zm2-2h14V5H5zm0 0V5z"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Document',
    plural: 'Documents',
  },
  typescript: {
    interface: 'ResumeDocumentData',
  },
  disableDuplicate: true,
  disableBulkDelete: true,
  disableBulkEdit: true,
  versions: false,
  timestamps: false,
  access: {
    read: authenticated,
    update: forbidden,
    create: forbidden,
    delete: forbidden,
  },
  hooks: {
    afterChange: [revalidateResumeDocumentHooks.afterChange, routeIndexHook.afterChange],
    afterDelete: [revalidateResumeDocumentHooks.afterDelete, routeIndexHook.afterDelete],
  },
  admin: {
    useAsTitle: 'title',
    group: AdminGroup.Resume,
    livePreview: {
      url: ({ data }) =>
        generateContentURL({
          collection: CollectionSlug.ResumeDocuments,
          slug: isString(data?.slug) ? data.slug : undefined,
        }),
    },
    defaultColumns: ['title', 'slug', 'createdAt'],
    disableCopyToLocale: true,
    pagination: {
      defaultLimit: 25,
      limits: [25],
    },
  },
  defaultSort: ['-createdAt'],
  fields: [
    TitleField({
      listViewThumbnailPath: 'thumbnails_en.0.value',
    }),
    {
      type: 'text',
      name: 'slug',
      label: 'Slug',
      index: true,
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      type: 'date',
      name: 'createdAt',
      label: 'Creation Date',

      admin: {
        date: {
          displayFormat: 'yyyy-MM-dd - HH:mm:ss',
        },
        hidden: false,
        position: 'sidebar',
      },
    },
    {
      type: 'relationship',
      name: 'jobId',
      label: 'Job ID',
      relationTo: CollectionSlug.PayloadJobs,
      maxDepth: 0,
      admin: {
        ...adminDefaults,
        position: 'sidebar',
      },
    },
    {
      type: 'text',
      name: 'checksum_en',
      label: 'Document Checksum [EN]',
      index: true,
      admin: {
        ...adminDefaults,
        position: 'sidebar',
      },
    },
    {
      type: 'text',
      name: 'checksum_de',
      label: 'Document Checksum [DE]',
      index: true,
      admin: {
        ...adminDefaults,
        position: 'sidebar',
      },
    },

    SectionGroupField({
      label: 'Generated Documents',
      description: `
          The following data was generated during the resume generation process and used to create the resume.
        `,
      fields: [
        {
          type: 'upload',
          name: 'document_en',
          label: 'EN',
          relationTo: [CollectionSlug.MediaFiles],
          maxDepth: 0,
          admin: {
            ...adminDefaults,
            ...uploadDefaults,
          },
        },
        {
          type: 'upload',
          name: 'document_de',
          label: 'DE',
          relationTo: [CollectionSlug.MediaFiles],
          maxDepth: 0,
          admin: {
            ...adminDefaults,
            ...uploadDefaults,
          },
        },
      ],
    }),

    SectionGroupField({
      label: 'Generated Thumbnails',
      description: `
          The following data was generated during the resume generation process and used to create the resume.
        `,
      fields: [
        {
          type: 'row',
          fields: [
            {
              type: 'upload',
              name: 'thumbnails_en',
              label: 'EN',
              relationTo: [CollectionSlug.MediaImages],
              maxDepth: 0,
              hasMany: true,
              admin: {
                ...adminDefaults,
                ...uploadDefaults,
                width: '50%',
              },
            },
            {
              type: 'upload',
              name: 'thumbnails_de',
              label: 'DE',
              relationTo: [CollectionSlug.MediaImages],
              maxDepth: 0,
              hasMany: true,
              admin: {
                ...adminDefaults,
                ...uploadDefaults,
                width: '50%',
              },
            },
          ],
        },
      ],
    }),

    SectionGroupField({
      label: 'Generated Data',
      description: `
          The following data was generated during the resume generation process and used to create the resume.
        `,
      fields: [
        {
          type: 'tabs',
          tabs: [
            {
              label: 'English',
              fields: [
                {
                  type: 'json',
                  name: 'data_en',
                  label: false,
                  admin: {
                    ...adminDefaults,
                    ...codeDefaults,
                  },
                },
              ],
            },
            {
              label: 'German',
              fields: [
                {
                  type: 'json',
                  name: 'data_de',
                  label: false,
                  admin: {
                    ...adminDefaults,
                    ...codeDefaults,
                  },
                },
              ],
            },
          ],
        },
      ],
    }),

    GeneratorFlagsField(),
  ],
}
