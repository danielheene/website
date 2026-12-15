import type { CollectionConfig } from 'payload'

import { AttributionField } from '@/fields/Attribution'
import { GeneratorFlagsField } from '@/fields/GeneratorFlags'
import { scopeMediaAssets } from '@/fields/GeneratorFlags/baseFilter'
import { anyone } from '@/lib/access/anyone'
import { authenticated } from '@/lib/access/authenticated'
import { generateChecksum } from '@/lib/payloadHooks/collection'
import { revalidateMediaUsageHooks } from '@/lib/payloadHooks/revalidateMediaUsage'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import { generatePeaks } from './hooks/generatePeaks'

const mediaUsageHooks = revalidateMediaUsageHooks(CollectionSlug.MediaAudios)

export const MediaAudios: CollectionConfig<CollectionSlug['MediaAudios']> = {
  slug: CollectionSlug.MediaAudios,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M16 8v2h-3v4.5a2.5 2.5 0 1 1-2-2.45V8h4V4H5v16h14V8zM3 2.992C3 2.444 3.447 2 3.999 2H16l5 5v13.993A1 1 0 0 1 20.007 22H3.993A1 1 0 0 1 3 21.008z"/></svg>',
  } satisfies AdminNavCustom,
  typescript: {
    interface: 'MediaAudio',
  },
  labels: {
    singular: 'Audio',
    plural: 'Audios',
  },
  hooks: {
    beforeChange: [generateChecksum],
    afterChange: [generatePeaks, mediaUsageHooks.afterChange],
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
    mimeTypes: ['audio/*'],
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

    {
      name: 'peaks',
      type: 'json',
      label: 'Waveform',
      admin: {
        readOnly: true,
        description:
          'Loudness per slice (0–1), measured by a job after upload; the player draws it.',
        disableListColumn: true,
        disableListFilter: true,
        disableGroupBy: true,
        condition: (data) => Array.isArray(data?.peaks),
      },
      typescriptSchema: [
        () => ({
          type: 'array',
          items: {
            type: 'number',
          },
        }),
      ],
    },

    AttributionField(),

    GeneratorFlagsField(),
  ],
  versions: false,
}
