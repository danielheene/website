import type { CollectionConfig } from 'payload'

import { AttributionField } from '@/fields/Attribution'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { scopeMediaAssets } from '@/fields/GeneratorFlags/baseFilter'
import { MediaField } from '@/fields/Media'
import { anyone } from '@/lib/access/anyone'
import { authenticated } from '@/lib/access/authenticated'
import { generateChecksum } from '@/lib/payloadHooks/collection'
import { revalidateMediaUsageHooks } from '@/lib/payloadHooks/revalidateMediaUsage'
import { AdminGroup } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { generateThumbnail } from './hooks/generateThumbnail'

const mediaUsageHooks = revalidateMediaUsageHooks(CollectionSlug.MediaVideos)

export const MediaVideos: CollectionConfig<CollectionSlug['MediaVideos']> = {
  slug: CollectionSlug.MediaVideos,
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
