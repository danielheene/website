import type { CollectionConfig } from 'payload'

import { anyone } from '@/lib/access/anyone'
import { authenticated } from '@/lib/access/authenticated'
import { AdminGroup, type AdminNavCustom } from '@/types/admin-panel'
import { CollectionSlug } from '@/types/collections'

import {
  invalidateRedirectsAfterChange,
  invalidateRedirectsAfterDelete,
} from './hooks/invalidateRedirects'
import { normalizeFromPath } from './hooks/normalizeFromPath'
import { preventRedirectLoops } from './hooks/preventRedirectLoops'

/** HTTP status codes offered for redirects. */
export const REDIRECT_STATUS_CODES = [
  {
    label: '301 — Moved Permanently',
    value: '301',
  },
  {
    label: '302 — Found (temporary)',
    value: '302',
  },
  {
    label: '307 — Temporary Redirect (preserves method)',
    value: '307',
  },
  {
    label: '308 — Permanent Redirect (preserves method)',
    value: '308',
  },
] as const

/**
 * Source-path to destination mappings applied by `proxy.ts` before rendering.
 *
 * A destination is either a literal path/URL or a reference to a document, in
 * which case the current path is resolved at request time — so a later slug
 * change cannot turn the redirect into a dead link.
 *
 * Rows are created manually by editors, and automatically by
 * `createSlugChangeRedirect` when a document's slug changes.
 */
export const Redirects: CollectionConfig<CollectionSlug['Redirects']> = {
  slug: CollectionSlug.Redirects,
  custom: {
    navIcon:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M9.875 18.125Q9 17.25 9 16t.875-2.125T12 13t2.125.875T15 16t-.875 2.125T12 19t-2.125-.875M4.075 12q.35-2.975 2.6-4.988T11.975 5q1.825 0 3.375.738T18 7.75V5h2v7h-7v-2h4.2q-.8-1.35-2.162-2.175T12 7Q9.8 7 8.125 8.425T6.1 12z"/></svg>',
  } satisfies AdminNavCustom,
  labels: {
    singular: 'Redirect',
    plural: 'Redirects',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    // the proxy reads redirects for anonymous visitors
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: AdminGroup.Settings,
    useAsTitle: 'from',
    pagination: {
      defaultLimit: 25,
      limits: [25, 50, 100],
    },
    defaultColumns: ['from', 'type', 'statusCode', 'enabled', 'updatedAt'],
    listSearchableFields: ['from', 'toPath'],
    disableCopyToLocale: true,
  },
  hooks: {
    beforeValidate: [normalizeFromPath],
    beforeChange: [preventRedirectLoops],
    afterChange: [invalidateRedirectsAfterChange],
    afterDelete: [invalidateRedirectsAfterDelete],
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'From path',
      admin: {
        description:
          'Path to redirect away from, e.g. /old-article. Leading slash is added automatically; query strings are ignored.',
      },
    },
    {
      name: 'type',
      type: 'radio',
      required: true,
      defaultValue: 'reference',
      options: [
        {
          label: 'Document',
          value: 'reference',
        },
        {
          label: 'Custom path or URL',
          value: 'custom',
        },
      ],
      admin: {
        layout: 'horizontal',
        description: 'Referencing a document keeps the target correct if its slug changes later.',
      },
    },
    {
      name: 'toDocument',
      type: 'relationship',
      label: 'Target document',
      maxDepth: 1,
      relationTo: [
        CollectionSlug.Pages,
        CollectionSlug.BlogPosts,
        CollectionSlug.BlogTopics,
        CollectionSlug.ResumeDocuments,
      ],
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'reference',
      },
    },
    {
      name: 'toPath',
      type: 'text',
      label: 'Target path or URL',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'custom',
        description: 'An internal path such as /blog, or an absolute URL.',
      },
    },
    {
      name: 'statusCode',
      type: 'select',
      required: true,
      defaultValue: '301',
      options: [...REDIRECT_STATUS_CODES],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Disable to keep the row without applying it.',
      },
    },
    {
      name: 'origin',
      type: 'select',
      defaultValue: 'manual',
      options: [
        {
          label: 'Manual',
          value: 'manual',
        },
        {
          label: 'Automatic (slug change)',
          value: 'slug-change',
        },
      ],
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'How this redirect was created.',
      },
    },
  ],
  timestamps: true,
}
