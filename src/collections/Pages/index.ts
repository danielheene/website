import type { CollectionConfig } from 'payload'

import {
  PAGE_BLOCK_SLUGS,
  PAGE_RESUME_BLOCK_SLUGS,
  PAGE_RICHTEXT_EXTRA_BLOCK_SLUGS,
} from '@/blocks'
import { RESUME_PAGE_SLUG } from '@/collections/Pages/constants'
import { sanitizePageDataByLayout } from '@/collections/Pages/hooks/sanitizeDataByLayout'
import {
  hideVersionsTabForSingleVersion,
  SINGLE_VERSION_DRAFTS,
} from '@/collections/shared/singleVersionDrafts'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { HeroSlidesField } from '@/fields/HeroSlides'
import { MetaField } from '@/fields/Meta'
import { ProtectedField } from '@/fields/Protected'
import { RichTextField } from '@/fields/RichText'
import { SectionGroupField } from '@/fields/SectionGroup'
import { SidebarField } from '@/fields/Sidebar'
import { SlugField } from '@/fields/Slug'
import { TitleField } from '@/fields/Title'
import { authenticated } from '@/lib/access/authenticated'
import { authenticatedOrPublished } from '@/lib/access/authenticatedOrPublished'
import { authenticatedUnprotected } from '@/lib/access/authenticatedUnprotected'
import { generatePreviewPath } from '@/lib/generatePreviewPath'
import { enqueueGenerateMeta } from '@/lib/payloadHooks/enqueueGenerateMeta'
import { protectedDocumentHooks } from '@/lib/payloadHooks/protectedDocumentHooks'
import { revalidateContentHooks } from '@/lib/payloadHooks/revalidateContentHooks'
import { routeIndexHooks } from '@/lib/payloadHooks/routeIndexHooks'
import { seedActionsMenuItems } from '@/lib/seed/seedActionsMenuItems'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'
import type { Page } from '@/types/payload'
import { PAGE_LAYOUT, PAGE_LAYOUT_LABEL } from '@/types/select-options'

const isRichTextLayout = (data: Partial<Page>) => data?.layout === PAGE_LAYOUT.RICH_TEXT

const isSectionsLayout = (data: Partial<Page>) => data?.layout === PAGE_LAYOUT.SECTIONS

const routeIndexHook = routeIndexHooks(CollectionSlug.Pages)
const revalidateHooks = revalidateContentHooks(CollectionSlug.Pages)
const protectedHooks = protectedDocumentHooks(CollectionSlug.Pages)

export const Pages: CollectionConfig<CollectionSlug['Pages']> = {
  slug: CollectionSlug.Pages,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M3 21V3h18v18zm2-2h14V5H5zM5 5v14zm4.075 11.25L12 14.475l2.925 1.775l-.775-3.325l2.6-2.25l-3.425-.275L12 7.25l-1.325 3.15l-3.425.275l2.6 2.25z"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Page',
    plural: 'Pages',
  },
  defaultPopulate: {
    title: true,
    slug: true,
  },
  defaultSort: ['title', 'slug'],
  disableDuplicate: true,
  access: {
    create: authenticated,
    delete: authenticatedUnprotected,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  disableBulkEdit: true,
  admin: {
    group: AdminGroup.General,
    useAsTitle: 'title',
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
    defaultColumns: ['title', 'slug', 'status', 'updatedAt'],
    livePreview: {
      url: ({ data }) => generatePreviewPath(CollectionSlug.Pages, data.slug ?? ''),
    },
    preview: (data: Partial<Page>) => generatePreviewPath(CollectionSlug.Pages, data.slug ?? ''),
    components: {
      listMenuItems: seedActionsMenuItems(CollectionSlug.Pages, 'Pages'),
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
    /* -------------- Main  Content -------------- */
    TitleField({
      listViewThumbnailPath: 'hero.slides.0.media.value',
    }),

    /* -------------- Sidebar Content -------------- */
    ProtectedField(),

    SlugField(),

    {
      type: 'select',
      name: 'layout',
      access: {
        update: ({ doc }) => {
          return !doc?.protected
        },
      },
      defaultValue: PAGE_LAYOUT.RICH_TEXT,
      required: true,
      interfaceName: 'PageLayout',
      options: Object.values(PAGE_LAYOUT).map((layout) => ({
        label: PAGE_LAYOUT_LABEL[layout],
        value: layout,
      })),
      admin: {
        position: 'sidebar',
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
      },
    },

    /* -------------- Tabs Content -------------- */
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          name: 'hero',
          fields: [
            SectionGroupField({
              label: 'Background',
              description:
                'The hero background strip. Add one or more slides, then reorder or replace them.',
              fields: [
                HeroSlidesField({
                  name: 'slides',
                }),
              ],
            }),
            {
              name: 'contentType',
              type: 'select',
              defaultValue: 'title',
              options: [
                {
                  label: 'Use Title as Hero Content',
                  value: 'title',
                },
                {
                  label: 'Use Custom Content',
                  value: 'custom',
                },
              ],
              admin: {
                disableListColumn: true,
                disableListFilter: true,
                disableGroupBy: true,
              },
            },
            RichTextField({
              name: 'content',
              editorVariant: 'post',
              modifyBlocks: (blocks) => [...blocks, BlockSlug.TwoColumnContent],
              // custom hero content replaces the page title, so it may hold the page's h1
              headingSizes: ['h1', 'h2', 'h3', 'h4'],
              overrides: {
                admin: {
                  condition: (_, siblingData) => siblingData?.contentType === 'custom',
                },
              },
            }),
            {
              type: 'row',
              admin: {
                condition: (_, siblingData) => siblingData?.contentType === 'custom',
              },
              fields: [],
            },
          ],
        },
        {
          label: 'Content',
          fields: [
            // Named after the layout that shows it (`richText`, as `sections` is); same editor as
            // BlogPosts' `content`, so both render through the shared article layout.
            RichTextField({
              name: 'richText',
              editorVariant: 'post',
              modifyBlocks: (blocks) => [...blocks, ...PAGE_RICHTEXT_EXTRA_BLOCK_SLUGS],
              overrides: {
                label: false,
                admin: {
                  condition: (data) => isRichTextLayout(data),
                },
              },
            }),
            {
              name: 'sections',
              type: 'blocks',
              label: false,
              blocks: [],
              blockReferences: PAGE_BLOCK_SLUGS,
              minRows: 1,
              filterOptions: ({ data }) =>
                PAGE_BLOCK_SLUGS.filter((blockSlug) => {
                  if (PAGE_RESUME_BLOCK_SLUGS.includes(blockSlug))
                    return data?.slug === RESUME_PAGE_SLUG

                  return true
                }),
              admin: {
                condition: (data) => isSectionsLayout(data),
                disableListColumn: true,
                disableListFilter: true,
                disableGroupBy: true,
                disableBulkEdit: true,
              },
            },
          ],
        },
        {
          label: 'Sidebar',
          description: 'Shown below the table of contents.',
          admin: {
            condition: (data) => isRichTextLayout(data),
          },
          fields: [SidebarField()],
        },
        {
          label: 'SEO',
          fields: [MetaField()],
        },
      ],
    },

    GeneratorFlagsField(),
  ],
  hooks: {
    beforeValidate: [sanitizePageDataByLayout],
    beforeChange: [protectedHooks.beforeChange],
    beforeDelete: [protectedHooks.beforeDelete],
    afterChange: [
      revalidateHooks.afterChange,
      enqueueGenerateMeta(CollectionSlug.Pages),
      routeIndexHook.afterChange,
    ],
    afterDelete: [revalidateHooks.afterDelete, routeIndexHook.afterDelete],
  },
  trash: true,
  versions: SINGLE_VERSION_DRAFTS,
}
