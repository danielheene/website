import type { CollectionConfig } from 'payload'

import { authenticated } from '@/lib/access/authenticated'
import { forbidden } from '@/lib/access/forbidden'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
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
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M3.025 20.975Q2 19.95 2 18.5t1.025-2.475T5.5 15q.45 0 .875.112t.8.313L11 11.6V8.85q-1.1-.325-1.8-1.237T8.5 5.5q0-1.45 1.025-2.475T12 2t2.475 1.025T15.5 5.5q0 1.2-.7 2.113T13 8.85v2.75l3.85 3.825q.375-.2.788-.312T18.5 15q1.45 0 2.475 1.025T22 18.5t-1.025 2.475T18.5 22t-2.475-1.025T15 18.5q0-.45.112-.875t.313-.8L12 13.4l-3.425 3.425q.2.375.313.8T9 18.5q0 1.45-1.025 2.475T5.5 22t-2.475-1.025m16.538-1.412Q20 19.125 20 18.5t-.437-1.062T18.5 17t-1.062.438T17 18.5t.438 1.063T18.5 20t1.063-.437m-6.5-13q.437-.438.437-1.063t-.437-1.062T12 4t-1.062.438T10.5 5.5t.438 1.063T12 7t1.063-.437m-6.5 13Q7 19.125 7 18.5t-.437-1.062T5.5 17t-1.062.438T4 18.5t.438 1.063T5.5 20t1.063-.437"/></svg>',
  } satisfies AdminNavCustom,
  access: {
    create: forbidden,
    delete: forbidden,
    // readable so the table can be inspected when a reference looks wrong;
    // writes stay denied, and the plugin bypasses access via `overrideAccess`
    read: authenticated,
    update: forbidden,
  },
  admin: {
    group: AdminGroup.Settings,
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
