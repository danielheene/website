import type { CollectionConfig } from 'payload'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { BilingualRichTextField } from '@/fields/BilingualRichText'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/collection'
import { revalidateResumeDataHooks } from '@/lib/payloadHooks/revalidateResumeData'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { calculateJobInterval } from './hooks/calculateJobInterval'
import { enqueueCalculateSkillTagInterval } from './hooks/enqueueCalculateSkillTagInterval'

export const ResumeJobs: CollectionConfig<CollectionSlug['ResumeJobs']> = {
  slug: CollectionSlug.ResumeJobs,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M2 21V6h6V2h8v4h6v15zm2-2h16V8H4zm6-13h4V4h-4zM4 19V8z"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Job',
    plural: 'Jobs',
  },
  typescript: {
    interface: 'ResumeJobData',
  },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
    create: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [enqueueCalculateSkillTagInterval, revalidateResumeDataHooks.afterChange],
    afterDelete: [revalidateResumeDataHooks.afterDelete],
    afterOperation: [generateResumeDocumentHook],
  },
  admin: {
    useAsTitle: 'employer',
    group: AdminGroup.Resume,
    pagination: {
      defaultLimit: 50,
      limits: [50, 100],
    },
    defaultColumns: ['employer', 'title', 'startDate', 'endDate', 'interval'],
    disableCopyToLocale: true,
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
  defaultSort: ['startDate'],
  // defaultPopulate: {
  //   employer: true,
  //   title: true,
  //   startDate: true,
  //   endDate: true,
  //   tasks: true,
  //   // skills: true,
  // },
  // disableDuplicate: true,
  // forceSelect: {
  //   employer: true,
  //   title: true,
  //   startDate: true,
  //   endDate: true,
  //   employmentInterval: true,
  // },
  fields: [
    {
      type: 'group',
      label: 'Job Details',
      admin: {
        hideGutter: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'employer',
              type: 'text',
              required: true,
              admin: {
                width: '50%',
              },
            },
            {
              name: 'title',
              type: 'text',
              required: true,
              admin: {
                width: '50%',
              },
            },
          ],
        },
      ],
    },
    {
      type: 'group',
      admin: {
        hideGutter: true,
      },
      fields: [
        {
          type: 'array',
          name: 'tasks',
          label: 'Tasks',
          labels: {
            singular: 'Task',
            plural: 'Tasks',
          },
          defaultValue: [],
          fields: [
            BilingualRichTextField({
              name: 'task',
              layout: 'row',
              editorVariant: 'minimal',
              required: true,
              label: false,
            }),
          ],
        },
      ],
    },

    {
      name: 'startDate',
      label: 'Employment Start',
      type: 'date',
      required: true,
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'monthOnly',
          displayFormat: 'MM/yyyy',
        },
      },
    },
    {
      name: 'endDate',
      label: 'Employment End',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'monthOnly',
          displayFormat: 'MM/yyyy',
        },
      },
    },
    {
      name: 'interval',
      label: 'Employment (months)',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [calculateJobInterval],
      },
    },

    {
      type: 'relationship',
      name: 'skillTags',
      relationTo: [CollectionSlug.ResumeSkillTags],
      // filterOptions: () => {
      //   return {
      //     _status: {
      //       equals: 'published',
      //     },
      //   }
      // },
      hasMany: true,
      admin: {
        appearance: 'select',
        position: 'sidebar',
        allowCreate: true,
        allowEdit: true,
        isSortable: true,
      },
    },

    GeneratorFlagsField(),
  ],
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
