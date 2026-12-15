import type { CollectionConfig, Field } from 'payload'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

import { get, truncate } from 'lodash-es'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { BilingualRichTextField } from '@/fields/BilingualRichText'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { SkillTypeField } from '@/fields/SkillType'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/collection'
import { revalidateResumeDataHooks } from '@/lib/payloadHooks/revalidateResumeData'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import {
  enqueueCalculateSkillTagType,
  enqueueCalculateSkillTagTypeAfterDelete,
} from './hooks/enqueueCalculateSkillTagType'
import { enqueueSyncSkillSorting } from './hooks/enqueueSyncSkillSorting'

/**
 * The list view offers only title, type and status. `id` stays selectable:
 * declaring it would turn it into a custom, editor-supplied ID.
 */
const withoutListColumn = <T extends Field>(field: T): T => ({
  ...field,
  admin: {
    ...field.admin,
    disableListColumn: true,
  },
})

/** Payload's own timestamp fields, which it only adds when a collection doesn't declare them. */
const TIMESTAMP_FIELDS = ['createdAt', 'updatedAt', 'deletedAt'] as const

export const ResumeSkills: CollectionConfig<CollectionSlug['ResumeSkills']> = {
  slug: CollectionSlug.ResumeSkills,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M4 22a8 8 0 1 1 16 0h-2a6 6 0 0 0-12 0zm8-9c-3.315 0-6-2.685-6-6s2.685-6 6-6s6 2.685 6 6s-2.685 6-6 6m0-2c2.21 0 4-1.79 4-4s-1.79-4-4-4s-4 1.79-4 4s1.79 4 4 4"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Skill',
    plural: 'Skills',
  },
  typescript: {
    interface: 'ResumeSkillData',
  },
  access: {
    read: authenticatedOrPublished,
    update: authenticated,
    create: authenticated,
    delete: authenticated,
    readVersions: authenticated,
  },
  hooks: {
    afterChange: [enqueueCalculateSkillTagType, revalidateResumeDataHooks.afterChange],
    afterDelete: [enqueueCalculateSkillTagTypeAfterDelete, revalidateResumeDataHooks.afterDelete],
    afterOperation: [generateResumeDocumentHook, enqueueSyncSkillSorting],
  },
  admin: {
    useAsTitle: 'title',
    group: AdminGroup.Resume,
    groupBy: true,
    defaultColumns: ['title', '_status'],
    disableCopyToLocale: true,
    components: {
      beforeListTable: [
        '@/fields/SkillType/components/GroupByHeaderBadges#GroupByHeaderBadges',
        '@/fields/SkillType/components/ForceGroupBySkillType#ForceGroupBySkillType',
        '@/collections/ResumeSkills/components/AdjustListViewColumnWIdths',
      ],

      listMenuItems: ['@/components/AdminPanel/SyncSkillSortingAction#SyncSkillSortingAction'],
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
  // defaultPopulate: {
  //   content: {
  //     en: true,
  //     de: true,
  //   },
  //   slug: true,
  //   type: true,
  //   experienceInterval: true,
  // },
  disableBulkEdit: false,
  disableDuplicate: true,
  lockDocuments: false,
  forceSelect: {
    content: true,
    title: true,
    type: true,
  },
  fields: [
    /* -------------- Main  Content -------------- */
    withoutListColumn(
      BilingualRichTextField({
        name: 'content',
        label: 'Content',
        editorVariant: 'minimal',
        layout: 'row',
        required: true,
      }),
    ),

    /* -------------- Virtual Fields -------------- */
    {
      type: 'text',
      name: 'title',
      label: 'Title',
      admin: {
        hidden: true,
        readOnly: true,
        components: {
          Cell: '@/collections/ResumeSkills/components/TitleCell#TitleCell',
        },
        disableListFilter: false,
        disableListColumn: false,
        disableGroupBy: true,
        disableBulkEdit: true,
      },
      hooks: {
        afterRead: [
          ({ siblingData }) => {
            // oxlint-disable-next-line anti-slop/require-safety-comment-for-type-assertion
            const data = get(siblingData, 'content.en') as SerializedEditorState

            if (!data) return ''

            const textValue = convertLexicalToPlaintext({ data }).trim()

            return truncate(textValue, {
              length: 35,
            })
          },
        ],
      },
    },

    /* -------------- Sidebar Content -------------- */
    SkillTypeField({
      overrides: {
        admin: {
          position: 'sidebar',
          disableListFilter: true,
          disableBulkEdit: true,
          disableListColumn: true,
        },
      },
    }),
    {
      type: 'relationship',
      name: 'skillTags',
      relationTo: [CollectionSlug.ResumeSkillTags],
      hasMany: true,
      admin: {
        disableListColumn: true,
        appearance: 'select',
        position: 'sidebar',
        allowCreate: true,
        allowEdit: true,
        isSortable: true,
      },
    },

    // {
    //   name: 'experienceInterval',
    //   label: 'Experience (months)',
    //   type: 'number',
    //   virtual: true,
    //   defaultValue: 0,
    //   admin: {
    //     readOnly: true,
    //     position: 'sidebar',
    //   },
    //   hooks: {
    //     afterRead: [
    //       async ({ req, originalDoc }) => {
    //         const { docs: skilledJobs = [] } = await req.payload.find({
    //           collection: CollectionSlug['ResumeJobs'],
    //           depth: 1,
    //           where: {
    //             and: [
    //               {
    //                 skills: {
    //                   contains: originalDoc.id,
    //                 },
    //               },
    //               {
    //                 _status: {
    //                   equals: 'published',
    //                 },
    //               },
    //             ],
    //           },
    //           select: {
    //             employmentInterval: true,
    //           },
    //           pagination: false,
    //           req,
    //         })
    //
    //         const interval: number = skilledJobs.reduce(
    //           (acc: number, job: ResumeJobData) => acc + job.employmentInterval,
    //           0,
    //         )
    //
    //         return interval
    //       },
    //     ],
    //   },
    // },

    withoutListColumn(GeneratorFlagsField()),

    /* ------------ ID + Timestamps (declared only to drop their list columns) ------------ */
    ...TIMESTAMP_FIELDS.map((name): Field => ({
      name,
      type: 'date',
      index: true,
      admin: {
        hidden: true,
        disableBulkEdit: true,
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
      },
    })),
  ],
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
