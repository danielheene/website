import type { CollectionConfig } from 'payload'

import { authenticated } from '@/lib/access/authenticated'
import { forbidden } from '@/lib/access/forbidden'
import { CollectionSlug } from '@/types/collections'

/**
 * Bookkeeping table mapping referenced documents to the documents that use
 * them — every collection, via both `relationship` and `upload` fields, not
 * only media.
 *
 * One row per (target, source document, path). Rows are written by the
 * `references` plugin on every save and removed when the source document
 * is deleted, so "is this document still in use?" is a single indexed query
 * instead of a per-collection scan whose field paths differ everywhere.
 *
 * Machine-managed: every write is denied so nothing can edit it by hand. The
 * plugin writes with `overrideAccess` (the Local API default), which bypasses
 * those rules; the list menu queues a full rebuild (`rebuildReferenceIndex`).
 *
 * Reads are allowed for authenticated users. Denying them too made the table
 * impossible to inspect — a row that is missing and a row that is merely
 * unreadable look identical from the admin panel.
 */
export const References: CollectionConfig<CollectionSlug['DocumentReferences']> = {
  slug: CollectionSlug.DocumentReferences,
  access: {
    create: forbidden,
    delete: forbidden,
    // readable so the table can be inspected when a reference looks wrong;
    // writes stay denied, and the plugin bypasses access via `overrideAccess`
    read: authenticated,
    update: forbidden,
  },
  admin: {
    hidden: false,
    useAsTitle: 'targetId',
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
    defaultColumns: ['targetCollection', 'targetId', 'sourceCollection', 'sourceId', 'path'],
    components: {
      listMenuItems: [
        '@/components/AdminPanel/RebuildReferenceIndexAction#RebuildReferenceIndexAction',
      ],
    },
  },
  disableDuplicate: true,
  fields: [
    {
      name: 'targetCollection',
      type: 'text',
      required: true,
      index: true,
      admin: {
        description: 'Slug of the referenced collection.',
      },
    },
    {
      name: 'targetId',
      type: 'text',
      required: true,
      index: true,
      admin: {
        description: 'ID of the referenced document.',
      },
    },
    {
      name: 'sourceCollection',
      type: 'text',
      required: true,
      index: true,
      admin: {
        description: 'Slug of the collection or global holding the reference.',
      },
    },
    {
      name: 'sourceId',
      type: 'text',
      required: true,
      index: true,
      admin: {
        description: 'ID of the referencing document (the global slug for globals).',
      },
    },
    {
      name: 'sourceType',
      type: 'select',
      required: true,
      defaultValue: 'collection',
      options: [
        {
          label: 'Collection',
          value: 'collection',
        },
        {
          label: 'Global',
          value: 'global',
        },
      ],
    },
    {
      name: 'path',
      type: 'text',
      admin: {
        description: 'Dotted path to the reference within the source document.',
      },
    },
  ],
  timestamps: true,
}
