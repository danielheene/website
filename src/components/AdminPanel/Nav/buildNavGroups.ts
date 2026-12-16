import type {
  SanitizedCollectionConfig,
  SanitizedGlobalConfig,
  SanitizedPermissions,
  VisibleEntities,
} from 'payload'
import { getTranslation, type I18nClient } from '@payloadcms/translations'

import { isString } from 'lodash-es'

import { translate } from '@/lib/i18n/translate'
import {
  ADMIN_NAV_GROUPS,
  type AdminGroupValue,
  AdminNavigationType,
  type AdminNavigationTypeValue,
} from '@/types/admin-panel'

import { readNavIcon } from './navIcon'

export type AdminNavEntry = {
  type: AdminNavigationTypeValue
  slug: string
  label: string
  /** A whole SVG element, from the entity's `custom.navIcon`. */
  icon?: string
}

export type AdminNavGroup = {
  key: string
  /** False for a group shown without a heading. */
  label: false | string
  pinnedToBottom: boolean
  entries: AdminNavEntry[]
}

type Entity =
  | { type: AdminNavigationType['Collection']; config: SanitizedCollectionConfig }
  | { type: AdminNavigationType['Global']; config: SanitizedGlobalConfig }

export type BuildNavGroupsArgs = {
  collections: SanitizedCollectionConfig[]
  globals: SanitizedGlobalConfig[]
  /** What the user may see: `admin.hidden` already applied, as Payload computes it per request. */
  visibleEntities: VisibleEntities
  permissions: SanitizedPermissions
  i18n: I18nClient
}

const isAdminGroup = (group: string): group is AdminGroupValue =>
  ADMIN_NAV_GROUPS.some((navGroup) => navGroup.group === group)

// a JSX label (Payload allows one) has no text for the nav, so it shows the fallback
const labelText = (
  label: Parameters<typeof getTranslation>[0],
  fallback: string,
  i18n: I18nClient,
): string => {
  const text = getTranslation(label, i18n)

  return isString(text) ? text : fallback
}

const entityLabel = ({ type, config }: Entity, i18n: I18nClient): string =>
  labelText(
    type === AdminNavigationType.Collection ? config.labels.plural : config.label,
    config.slug,
    i18n,
  )

/** Where an entity goes: its `admin.group`, or Payload's "Collections"/"Globals" without one. */
const entityGroup = ({ type, config }: Entity, i18n: I18nClient) => {
  const { group } = config.admin

  if (!group) return { key: type, label: i18n.t(`general:${type}`) }

  const label = labelText(group, type, i18n)

  return { key: isString(group) ? group : label, label }
}

const groupLabel = (key: string, fallback: string, i18n: I18nClient): false | string => {
  if (!isAdminGroup(key)) return fallback

  const navGroup = ADMIN_NAV_GROUPS.find(({ group }) => group === key)

  if (!navGroup?.showLabel) return false

  return translate(i18n.language === 'de' ? 'de' : 'en', `adminPanel.navGroupLabel.${key}`)
}

// the listed groups in their order, then the others as they appear, then the pinned ones
const groupRank = (group: AdminNavGroup): number => {
  const index = ADMIN_NAV_GROUPS.findIndex(({ group: listed }) => listed === group.key)

  if (index === -1) return ADMIN_NAV_GROUPS.length

  return group.pinnedToBottom ? ADMIN_NAV_GROUPS.length + 1 + index : index
}

/**
 * The admin nav as Payload's default nav builds it (`groupNavItems`): the collections and globals
 * the user can see and read, grouped by `admin.group`, in config order (collections first). Group
 * order and headings come from `ADMIN_NAV_GROUPS`, the icons from each entity's `custom.navIcon`.
 */
export const buildNavGroups = ({
  collections,
  globals,
  visibleEntities,
  permissions,
  i18n,
}: BuildNavGroupsArgs): AdminNavGroup[] => {
  const entities: Entity[] = [
    ...collections
      .filter(({ slug }) => visibleEntities.collections.includes(slug))
      .map((config) => ({ type: AdminNavigationType.Collection, config })),
    ...globals
      .filter(({ slug }) => visibleEntities.globals.includes(slug))
      .map((config) => ({ type: AdminNavigationType.Global, config })),
  ]

  const groups = new Map<string, AdminNavGroup>()

  for (const entity of entities) {
    const { type, config } = entity
    const canRead = permissions[type]?.[config.slug]?.read === true

    // `admin.group: false` keeps an entity out of the nav, as in Payload's own
    if (config.admin.group === false || !canRead) continue

    const { key, label } = entityGroup(entity, i18n)

    const group: AdminNavGroup = groups.get(key) ?? {
      key,
      label: groupLabel(key, label, i18n),
      pinnedToBottom: ADMIN_NAV_GROUPS.some(
        (navGroup) => navGroup.group === key && navGroup.pinnedToBottom,
      ),
      entries: [],
    }

    group.entries.push({
      type,
      slug: config.slug,
      label: entityLabel(entity, i18n),
      icon: readNavIcon(config.custom),
    })
    groups.set(key, group)
  }

  return [...groups.values()].sort((first, second) => groupRank(first) - groupRank(second))
}
