import type { CustomComponent } from 'payload'

import { isProductionHost } from '@/lib/isProductionHost'

import type { SeedableCollection } from './seedableCollection'

/**
 * The list-menu entries that seed and clean dummy data, left out on the production host. Not
 * gated on `NODE_ENV`: every deployed image runs in production mode, the development one too.
 */
export const seedActionsMenuItems = (
  collectionSlug: SeedableCollection,
  collectionLabel: string,
): CustomComponent[] =>
  isProductionHost()
    ? []
    : [
        {
          path: '@/components/AdminPanel/SeedActions#SeedActions',
          clientProps: {
            collectionSlug,
            collectionLabel,
          },
        },
      ]
