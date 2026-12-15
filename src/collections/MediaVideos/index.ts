import type { CollectionConfig } from 'payload'

import { AttributionField } from '@/fields/Attribution'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { scopeMediaAssets } from '@/fields/GeneratorFlags/baseFilter'
import { MediaField } from '@/fields/Media'
import { anyone } from '@/lib/access/anyone'
import { authenticated } from '@/lib/access/authenticated'
import { generateChecksum } from '@/lib/payloadHooks/collection'
import { revalidateMediaUsageHooks } from '@/lib/payloadHooks/revalidateMediaUsage'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { generateThumbnail } from './hooks/generateThumbnail'

const mediaUsageHooks = revalidateMediaUsageHooks(CollectionSlug.MediaVideos)

export const MediaVideos: CollectionConfig<CollectionSlug['MediaVideos']> = {
  slug: CollectionSlug.MediaVideos,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M15 4v4h4v12H5V4zM3.999 2A.995.995 0 0 0 3 2.992v18.016a1 1 0 0 0 .993.992h16.014A1 1 0 0 0 21 20.992V7l-5-5zM15 11.667l-4.88-3.253a.4.4 0 0 0-.621.333v6.505a.4.4 0 0 0 .622.333L15 12.333a.4.4 0 0 0 0-.666"/></svg>',
  } satisfies AdminNavCustom,
  typescript: {
    interface: 'MediaVideo',
  },
  labels: {
    singular: 'Video',
    plural: 'Videos',
  },
  hooks: {
    beforeChange: [generateChecksum],
    afterChange: [generateThumbnail, mediaUsageHooks.afterChange],
    afterDelete: [mediaUsageHooks.afterDelete],
  },
  admin: {
    baseFilter: scopeMediaAssets,
    group: AdminGroup.Media,
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'type', 'extension', 'updatedAt'],
    disableCopyToLocale: true,
    pagination: {
      defaultLimit: 50,
      limits: [50, 100],
    },
    components: {
      Description: '@/components/AdminPanel/MediaScopeTabs#MediaScopeTabs',
      listMenuItems: ['@/components/AdminPanel/PixabaySearch#PixabayVideoSearch'],
    },
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  upload: {
    disableLocalStorage: true,
    withMetadata: false,
    mimeTypes: ['video/*'],
    adminThumbnail: ({ doc }) => {
      if (Array.isArray(doc.thumbnails) && doc.thumbnails.length > 0) {
        const thumbnailFilename = String(doc.filename).replace(/\.[^/.]+$/, '-thumbnail.png')

        return `/api/${CollectionSlug.MediaImages}/file/${thumbnailFilename}`
      }

      return null
    },
  },
  fields: [
    {
      name: 'filename',
      type: 'text',
      label: 'File Name',
      admin: {
        disableGroupBy: true,
        disableListColumn: false,
        disableListFilter: true,
      },
    },
    {
      name: 'checksum',
      type: 'text',
      label: 'Checksum',
      index: true,
      admin: {
        readOnly: true,
        disableGroupBy: true,
        disableListColumn: true,
        disableListFilter: true,
      },
    },

    AttributionField(),

    {
      type: 'upload',
      name: 'captions',
      label: 'Captions',
      relationTo: CollectionSlug.MediaFiles,
      filterOptions: {
        mimeType: { equals: 'text/vtt' },
      },
      admin: {
        description: 'A WebVTT file, shown as the video’s captions.',
      },
    },

    MediaField({
      name: 'thumbnails',
      relationTo: [CollectionSlug.MediaImages],
      hasMany: true,
      readOnly: true,
      allowCreate: false,
    }),

    GeneratorFlagsField(),
  ],
  versions: false,
}
