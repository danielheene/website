import type {
  SanitizedCollectionConfig,
  SanitizedGlobalConfig,
  SanitizedPermissions,
  VisibleEntities,
} from 'payload'
import type { I18nClient } from '@payloadcms/translations'

import { describe, expect, it } from 'vitest'

import { AdminGroup } from '@/types/admin-panel'

import { buildNavGroups } from './buildNavGroups'

const ICON = '<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>'

const collection = (
  slug: string,
  group: SanitizedCollectionConfig['admin']['group'],
  custom: Record<string, unknown> = {},
): SanitizedCollectionConfig =>
  // SAFETY: buildNavGroups reads only slug, labels.plural, admin.group and custom
  ({
    slug,
    labels: { singular: slug, plural: `${slug} list` },
    admin: { group },
    custom,
  }) as unknown as SanitizedCollectionConfig

const global = (slug: string, group: SanitizedGlobalConfig['admin']['group']) =>
  // SAFETY: buildNavGroups reads only slug, label, admin.group and custom
  ({
    slug,
    label: `${slug} label`,
    admin: { group },
    custom: {},
  }) as unknown as SanitizedGlobalConfig

const i18n = {
  language: 'en',
  fallbackLanguage: 'en',
  t: (key: string) => (key === 'general:collections' ? 'Collections' : 'Globals'),
  // SAFETY: getTranslation only calls t and reads the languages for plain string labels
} as unknown as I18nClient

// sanitized permissions only carry `read: true`, so an unreadable entity has no entry
const permissionsFor = (collections: string[], globals: string[] = []): SanitizedPermissions =>
  // SAFETY: buildNavGroups reads only `read` from each entity's permissions
  ({
    collections: Object.fromEntries(collections.map((slug) => [slug, { read: true }])),
    globals: Object.fromEntries(globals.map((slug) => [slug, { read: true }])),
  }) as unknown as SanitizedPermissions

const visible = (collections: string[], globals: string[] = []): VisibleEntities =>
  // SAFETY: the test configs use made-up slugs, which the generated slug unions don't list
  ({ collections, globals }) as VisibleEntities

const build = (
  collections: SanitizedCollectionConfig[],
  globals: SanitizedGlobalConfig[],
  permissions: SanitizedPermissions,
) =>
  buildNavGroups({
    collections,
    globals,
    visibleEntities: visible(
      collections.map(({ slug }) => slug),
      globals.map(({ slug }) => slug),
    ),
    permissions,
    i18n,
  })

describe('buildNavGroups', () => {
  it('orders the groups as ADMIN_NAV_GROUPS lists them, the pinned settings last', () => {
    const groups = build(
      [
        collection('users', AdminGroup.Settings),
        collection('posts', AdminGroup.Blog),
        collection('pages', AdminGroup.General),
        collection('extras', 'Extras'),
      ],
      [global('site', AdminGroup.Settings)],
      permissionsFor(['users', 'posts', 'pages', 'extras'], ['site']),
    )

    expect(groups.map(({ key, label }) => [key, label])).toEqual([
      [AdminGroup.General, false],
      [AdminGroup.Blog, 'Blog'],
      ['Extras', 'Extras'],
      [AdminGroup.Settings, 'Settings'],
    ])
    expect(groups.at(-1)?.entries.map(({ slug }) => slug)).toEqual(['users', 'site'])
  })

  it('leaves out what the user cannot read or see, and entities with `group: false`', () => {
    const collections = [
      collection('pages', AdminGroup.General),
      collection('secret', AdminGroup.General),
      collection('hidden', AdminGroup.General),
      collection('ungrouped', false),
    ]

    const groups = buildNavGroups({
      collections,
      globals: [],
      visibleEntities: visible(['pages', 'secret', 'ungrouped']),
      permissions: permissionsFor(['pages', 'hidden', 'ungrouped']),
      i18n,
    })

    expect(groups.flatMap(({ entries }) => entries.map(({ slug }) => slug))).toEqual(['pages'])
  })

  it("files an entity without a group under Payload's Collections group, with its icon", () => {
    const groups = build(
      [collection('notes', undefined, { navIcon: ICON }), collection('drafts', undefined)],
      [],
      permissionsFor(['notes', 'drafts']),
    )

    expect(groups).toEqual([
      {
        key: 'collections',
        label: 'Collections',
        pinnedToBottom: false,
        entries: [
          { type: 'collections', slug: 'notes', label: 'notes list', icon: ICON },
          { type: 'collections', slug: 'drafts', label: 'drafts list', icon: undefined },
        ],
      },
    ])
  })
})
