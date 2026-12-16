import type { AccessArgs, CollectionConfig } from 'payload'

import { isString } from 'lodash-es'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { HeroSlidesField } from '@/fields/HeroSlides'
import { MetaField } from '@/fields/Meta'
import { RichTextField } from '@/fields/RichText'
import { SlugField } from '@/fields/Slug'
import { TitleField } from '@/fields/Title'
import { ToggleField } from '@/fields/Toggle'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { generatePreviewPath } from '@/lib/generatePreviewPath'
import { enqueueGenerateMeta } from '@/lib/payloadHooks/enqueueGenerateMeta'
import { revalidateContentHooks } from '@/lib/payloadHooks/revalidateContentHooks'
import { routeIndexHooks } from '@/lib/payloadHooks/routeIndexHooks'
import { seedActionsMenuItems } from '@/lib/seed/seedActionsMenuItems'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { RESERVED_TOPIC_SLUGS } from '@/types/blog'
import { CollectionData, CollectionSlug } from '@/types/collections'
import { Topic } from '@/types/payload'

const routeIndexHook = routeIndexHooks(CollectionSlug.BlogTopics)
const revalidateHooks = revalidateContentHooks(CollectionSlug.BlogTopics)

export const BlogTopics: CollectionConfig<CollectionSlug['BlogTopics']> = {
  slug: CollectionSlug.BlogTopics,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M2 20V4h14l6 8l-6 8zm2-2h11l4.5-6L15 6H4zm7.75-6"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Topic',
    plural: 'Topics',
  },
  defaultPopulate: {
    title: true,
    slug: true,
  },
  defaultSort: ['highlighted', 'title'],
  disableDuplicate: true,
  admin: {
    useAsTitle: 'title',
    group: AdminGroup.Blog,
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
    livePreview: {
      url: ({ data }) => generatePreviewPath(CollectionSlug.BlogTopics, data.slug ?? ''),
    },
    preview: (data: Partial<CollectionData<CollectionSlug['BlogTopics']>>) =>
      generatePreviewPath(CollectionSlug.BlogTopics, data.slug ?? ''),
    listSearchableFields: ['title', 'slug'],
    defaultColumns: ['title', 'slug', 'featured'],
    components: {
      listMenuItems: seedActionsMenuItems(CollectionSlug.BlogTopics, 'Topics'),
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
  access: {
    create: authenticated,
    delete: async ({ req: { user, payload }, id, collectionConfig }: AccessArgs<Topic>) => {
      if (!user) return false

      const slug = collectionConfig?.slug ?? CollectionSlug.BlogTopics

      try {
        const { totalDocs } = await payload.count({
          collection: CollectionSlug.DocumentReferences,
          where: {
            and: [
              {
                targetCollection: {
                  equals: slug,
                },
              },
              {
                targetId: {
                  equals: id,
                },
              },
            ],
          },
        })

        return totalDocs === 0
      } catch (error) {
        payload.logger.error(error)

        return false
      }
    },
    read: authenticatedOrPublished,
    update: authenticated,
  },
  hooks: {
    afterChange: [
      revalidateHooks.afterChange,
      enqueueGenerateMeta(CollectionSlug.BlogTopics),
      routeIndexHook.afterChange,
    ],
    afterDelete: [revalidateHooks.afterDelete, routeIndexHook.afterDelete],
  },
  fields: [
    /* -------------- Main  Content -------------- */
    {
      type: 'row',
      fields: [
        TitleField({
          listViewThumbnailPath: 'hero.slides.0.media.value',
          // topic names are often short: AI
          minLength: 1,
        }),
        ToggleField({
          name: 'featured',
          iconActive: 'material-symbols:star',
          iconInactive: 'material-symbols:star-outline',
        }),
      ],
    },

    /* -------------- Sidebar Content -------------- */
    SlugField({
      overrides: {
        validate: (value: string | null | undefined) => {
          // this segment belongs to /blog/post/<slug>; a topic using it
          // would be unreachable
          if (isString(value) && RESERVED_TOPIC_SLUGS.includes(value)) {
            return `"${value}" is reserved by the blog routes — choose another slug.`
          }

          return true
        },
      },
    }),

    {
      name: 'hero',
      type: 'group',
      label: false,
      admin: {
        position: 'sidebar',
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
      },
      fields: [
        HeroSlidesField({
          name: 'slides',
          editorVariant: 'single',
        }),
      ],
    },

    /* -------------- Content -------------- */
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            RichTextField({
              name: 'content',
              editorVariant: 'caption',
              overrides: {
                label: false,
              },
            }),
          ],
        },
        {
          label: 'Related Posts',
          fields: [
            {
              name: 'relatedPosts',
              type: 'join',
              collection: CollectionSlug.BlogPosts,
              on: 'topics',
              hasMany: true,
              label: false,
              admin: {
                allowCreate: false,
                disableGroupBy: true,
                disableListColumn: true,
                disableListFilter: true,
              },
            },
          ],
        },
        {
          label: 'SEO',
          fields: [MetaField()],
        },
      ],
    },

    GeneratorFlagsField(),
  ],
  orderable: true,
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
