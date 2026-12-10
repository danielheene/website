import { CollectionConfig, Field } from 'payload'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { IconField } from '@/fields/Icon'
import { SkillTypeField } from '@/fields/SkillType'
import { SlugField } from '@/fields/Slug'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { generateResumeDocumentHook } from '@/lib/payloadHooks/collection'
import { revalidateResumeDataHooks } from '@/lib/payloadHooks/revalidateResumeData'
import { AdminGroup } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

const TIMESTAMP_FIELDS = ['createdAt', 'updatedAt', 'deletedAt'] as const

export const ResumeSkillTags: CollectionConfig<CollectionSlug['ResumeSkillTags']> = {
  slug: CollectionSlug.ResumeSkillTags,
  labels: {
    singular: 'Skill Tag',
    plural: 'Skill Tags',
  },
  typescript: {
    interface: 'ResumeSkillTagData',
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
    afterOperation: [generateResumeDocumentHook],
  },
  defaultSort: '_order',
  admin: {
    useAsTitle: 'title',
    groupBy: true,
    group: AdminGroup.Resume,
    pagination: {
      defaultLimit: 50,
      limits: [50, 100],
    },
    defaultColumns: ['title', 'slug', 'interval', 'status'],
    disableCopyToLocale: true,
    components: {
      beforeListTable: [
        '@/fields/SkillType/components/GroupByHeaderBadges#GroupByHeaderBadges',
        '@/fields/SkillType/components/ForceGroupBySkillType#ForceGroupBySkillType',
        '@/collections/ResumeSkills/components/AdjustListViewColumnWIdths',
      ],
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
  fields: [
    {
      type: 'row',
      fields: [
        IconField({
          overrides: {
            admin: {
              disableListColumn: true,
              disableListFilter: true,
              disableGroupBy: true,
              disableBulkEdit: true,
            },
          },
        }),
        TitleField({
          // tool names are often short: Git, PHP, Go
          minLength: 1,
          overrides: {
            label: 'Title',
            admin: {
              components: {
                Cell: '@/collections/ResumeSkillTags/components/TitleCell#TitleCell',
              },
            },
          },
        }),
      ],
    },

    SlugField(),

    SkillTypeField({
      overrides: {
        admin: {
          position: 'sidebar',
          description:
            'Resolved from the skills using this tag. Set by hand only for tags no skill uses.',
          disableListFilter: true,
          disableBulkEdit: true,
          disableListColumn: true,
        },
      },
    }),

    {
      type: 'number',
      name: 'interval',
      label: 'Employment',
      defaultValue: 0,
      hooks: {
        // tags created before this default, or never counted yet, read as 0 rather than empty
        afterRead: [({ value }) => value ?? 0],
      },
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },

    {
      name: 'relatedJobs',
      label: 'Related Jobs',
      type: 'join',
      collection: CollectionSlug.ResumeJobs,
      on: 'skillTags',
      admin: {
        allowCreate: false,
        defaultColumns: ['employer', 'title', 'startDate', 'endDate'],
        disableGroupBy: true,
        disableListColumn: true,
        disableListFilter: true,
      },
    },
    {
      name: 'relatedSkills',
      label: 'Related Skills',
      type: 'join',
      collection: CollectionSlug.ResumeSkills,
      on: 'skillTags',
      admin: {
        allowCreate: false,
        defaultColumns: ['title', 'type'],
        disableGroupBy: true,
        disableListColumn: true,
        disableListFilter: true,
      },
    },

    GeneratorFlagsField({
      disableGroupBy: true,
      disableBulkEdit: true,
      disableListColumn: true,
      disableListFilter: true,
    }),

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
