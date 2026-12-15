import { CollectionConfig } from 'payload'

import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { HeroSlidesField } from '@/fields/HeroSlides'
import { MetaField } from '@/fields/Meta'
import { RichTextField } from '@/fields/RichText'
import { SidebarField } from '@/fields/Sidebar'
import { SlugField } from '@/fields/Slug'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { generatePreviewPath } from '@/lib/generatePreviewPath'
import { enqueueGenerateMeta } from '@/lib/payloadHooks/enqueueGenerateMeta'
import { revalidateContentHooks } from '@/lib/payloadHooks/revalidateContentHooks'
import { routeIndexHooks } from '@/lib/payloadHooks/routeIndexHooks'
import { seedActionsMenuItems } from '@/lib/seed/seedActionsMenuItems'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'
import { BlogPostData } from '@/types/payload'

import { enqueueCalculateReadingTime } from './hooks/enqueueCalculateReadingTime'
import { enqueueGenerateAudio } from './hooks/enqueueGenerateAudio'
import { enqueueGenerateExcerpt } from './hooks/enqueueGenerateExcerpt'

const routeIndexHook = routeIndexHooks(CollectionSlug.BlogPosts)
const revalidateHooks = revalidateContentHooks(CollectionSlug.BlogPosts)

export const BlogPosts: CollectionConfig<CollectionSlug['BlogPosts']> = {
  slug: CollectionSlug.BlogPosts,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M3 21V3h18v18zm15-4H6v1.5h12zM6 15.5h12V14H6zM6 12h12V6H6zm0 5v1.5zm0-1.5V14zM6 12V6zm0 2v-2zm0 3v-1.5z"/></svg>',
  } satisfies AdminNavCustom,
  typescript: {
    interface: `BlogPostData`,
  },
  labels: {
    singular: 'Post',
    plural: 'Posts',
  },
  defaultPopulate: {
    title: true,
    slug: true,
  },
  disableDuplicate: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: AdminGroup.Blog,
    useAsTitle: 'title',
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
    defaultColumns: ['title', 'slug', 'updatedAt', 'status'],
    disableCopyToLocale: true,
    livePreview: {
      url: ({ data }) => generatePreviewPath(CollectionSlug.BlogPosts, data.slug ?? ''),
    },
    preview: (data: Partial<BlogPostData>) =>
      generatePreviewPath(CollectionSlug.BlogPosts, data.slug ?? ''),
    components: {
      listMenuItems: seedActionsMenuItems(CollectionSlug.BlogPosts, 'Posts'),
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
  hooks: {
    afterChange: [
      revalidateHooks.afterChange,
      enqueueGenerateExcerpt,
      enqueueCalculateReadingTime,
      enqueueGenerateAudio,
      enqueueGenerateMeta(CollectionSlug.BlogPosts),
      routeIndexHook.afterChange,
    ],
    afterDelete: [revalidateHooks.afterDelete, routeIndexHook.afterDelete],
  },
  fields: [
    /* -------------- Main  Content -------------- */
    TitleField({
      listViewThumbnailPath: 'hero.slides.0.media.value',
    }),

    /* -------------- Sidebar Content -------------- */

    SlugField(),
    {
      name: 'topics',
      type: 'relationship',
      admin: {
        position: 'sidebar',
        appearance: 'drawer',
        allowCreate: true,
        allowEdit: true,
      },
      hasMany: true,
      relationTo: [CollectionSlug.BlogTopics],
    },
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

    {
      type: 'row',
      admin: {
        position: 'sidebar',
      },
      fields: [
        {
          name: 'readingTime',
          type: 'number',
          label: 'Reading Time (min)',
          admin: {
            readOnly: true,
            width: '50%',
          },
        },
        {
          name: 'wordCount',
          type: 'number',
          label: 'Word Count',
          admin: {
            readOnly: true,
            width: '50%',
          },
        },
      ],
    },

    {
      name: 'audio',
      type: 'group',
      label: 'Audio Version',
      admin: {
        position: 'sidebar',
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
        condition: ({ value }) => value?.file?.id,
      },
      fields: [
        {
          name: 'file',
          type: 'upload',
          label: false,
          relationTo: CollectionSlug.MediaAudios,
          admin: {
            readOnly: true,
          },
        },
        {
          // hash of the narrated text, so saves that leave it unchanged don't record it again
          name: 'sourceHash',
          type: 'text',
          admin: {
            hidden: true,
          },
        },
      ],
    },

    /* -------------- Content -------------- */
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Article',
          fields: [
            RichTextField({
              name: 'content',
              editorVariant: 'post',
              overrides: {
                label: false,
              },
            }),
          ],
        },
        {
          label: 'Excerpt',
          fields: [
            RichTextField({
              name: 'excerpt',
              editorVariant: 'caption',
              overrides: {
                label: 'Excerpt',
                admin: {
                  description:
                    'Shown on post listings. When a post is published without one, Claude writes it from the article.',
                },
              },
            }),
          ],
        },
        {
          label: 'Sidebar',
          description: 'Shown below the table of contents.',
          fields: [SidebarField()],
        },
        {
          label: 'Search Preview',
          fields: [MetaField()],
        },
      ],
    },

    GeneratorFlagsField(),
  ],
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
