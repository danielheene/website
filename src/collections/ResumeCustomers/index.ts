import { CollectionConfig } from 'payload'

import { isString } from 'lodash-es'
import { cn } from 'tailwind-variants'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { SlugField } from '@/fields/Slug'
import { SVGUploadField } from '@/fields/SVGUpload'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { revalidateResumeDataHooks } from '@/lib/payloadHooks/revalidateResumeData'
import { sanitizeSvg } from '@/lib/sanitizeSvg'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { logoEndpoint } from './endpoints/logo'

export const ResumeCustomers: CollectionConfig<CollectionSlug['ResumeCustomers']> = {
  slug: CollectionSlug.ResumeCustomers,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="m17 21.25l-4.5-2.625V13.4l4.5-2.625l4.5 2.625v5.2zm-2.35-7.4L17 15.225l2.35-1.375L17 12.5zm3.1 5.2l2.25-1.3V15l-2.25 1.325zM14 17.75l2.25 1.325V16.35L14 15.025zm-6.825-6.925Q6 9.65 6 8t1.175-2.825T10 4t2.825 1.175T14 8t-1.175 2.825T10 12t-2.825-1.175M2 20v-2.8q0-.825.425-1.55t1.175-1.1q1.275-.65 2.875-1.1T10 13h.35q.15 0 .3.05q-.2.45-.337.938T10.1 15H10q-1.775 0-3.187.45t-2.313.9q-.225.125-.363.35T4 17.2v.8h6.3q.15.525.4 1.038t.55.962zm9.413-10.587Q12 8.825 12 8t-.587-1.412T10 6t-1.412.588T8 8t.588 1.413T10 10t1.413-.587M10.3 18"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Customer',
    plural: 'Customers',
  },
  typescript: {
    interface: 'ResumeCustomerData',
  },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
    create: authenticated,
    delete: authenticated,
    readVersions: authenticated,
  },
  hooks: {
    afterChange: [revalidateResumeDataHooks.afterChange],
    afterDelete: [revalidateResumeDataHooks.afterDelete],
  },
  admin: {
    group: AdminGroup.Resume,
    useAsTitle: 'title',
    pagination: {
      defaultLimit: 50,
      limits: [50, 100],
    },
    defaultColumns: ['title', 'slug'],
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
  endpoints: [logoEndpoint],
  orderable: true,
  fields: [
    // brand names are often short: OBI, EDEKA
    TitleField({ minLength: 1 }),
    SlugField(),
    {
      type: 'row',
      admin: {
        className: cn([
          'flex flex-col',
          String.raw`[&_.group-field\_\_wrap]:grow`,
          String.raw`[&_.group-field\_\_wrap]:flex`,
          String.raw`[&_.group-field\_\_wrap]:flex-col`,
          String.raw`[&_.group-field\_\_wrap_.render-fields]:grow`,
          String.raw`[&_.group-field\_\_wrap_.render-fields]:flex`,
          String.raw`[&_.group-field\_\_wrap_.code-field]:grow`,
          String.raw`[&_.group-field\_\_wrap_.code-field]:flex`,
          String.raw`[&_.group-field\_\_wrap_.code-field]:flex-col`,
          String.raw`[&_.group-field\_\_wrap_.field-type\_\_wrap]:grow`,
        ]),
      },
      fields: [
        {
          type: 'group',
          admin: {
            width: '50%',
          },
          fields: [
            SVGUploadField({
              fieldToUse: 'svg',
            }),
          ],
        },
        {
          type: 'group',
          admin: {
            width: '50%',
          },
          fields: [
            {
              type: 'code',
              name: 'svg',
              label: false,
              hooks: {
                /**
                 * Sanitizes on write, server-side. The admin panel runs uploads
                 * through `svgo` in the browser, but that is bypassable by
                 * posting to the API — and the logo endpoint serves this value
                 * as a public file.
                 */
                beforeChange: [({ value }) => (isString(value) ? sanitizeSvg(value) : value)],
              },
              admin: {
                disableBulkEdit: true,
                disableListColumn: true,
                disableGroupBy: true,
                disableListFilter: true,
                language: 'xml',
                editorOptions: {
                  fontSize: 14,
                  readOnly: true,
                  lineNumbers: 'off',
                  fontFamily: 'var(--font-mono)',
                  folding: false,
                  experimentalWhitespaceRendering: 'svg',
                  contextmenu: false,
                },
                editorProps: {
                  language: 'xml',
                  height: '100%',
                },
              },
            },
          ],
        },
      ],
    },

    GeneratorFlagsField(),
  ],
  versions: SINGLE_VERSION_DRAFTS,
}
