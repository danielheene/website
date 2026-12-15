export const AdminGroup = {
  Resume: 'resume',
  Blog: 'blog',
  Media: 'media',
  General: 'general',
  Settings: 'settings',
} as const

export type AdminGroup = typeof AdminGroup

export type AdminGroupKey = keyof AdminGroup & string

export type AdminGroupValue = AdminGroup[AdminGroupKey] & string

export const AdminNavigationType = {
  Collection: 'collections',
  Global: 'globals',
} as const

export type AdminNavigationType = typeof AdminNavigationType

export type AdminNavigationTypeKey = keyof AdminNavigationType & string

export type AdminNavigationTypeValue = AdminNavigationType[AdminNavigationTypeKey] & string

/**
 * The server-only `custom` of a collection or global, as the admin nav reads it: `navIcon` is a
 * whole SVG element, drawn in `currentColor` and sized by the nav.
 */
export type AdminNavCustom = { navIcon: string }

/**
 * The admin nav's groups (the `admin.group` of collections and globals), in the order they show.
 * Groups not listed here follow the listed ones, ahead of those `pinnedToBottom`.
 */
export const ADMIN_NAV_GROUPS: {
  group: AdminGroupValue
  showLabel: boolean
  pinnedToBottom?: boolean
}[] = [
  { group: AdminGroup.General, showLabel: false },
  { group: AdminGroup.Blog, showLabel: true },
  { group: AdminGroup.Resume, showLabel: true },
  { group: AdminGroup.Media, showLabel: true },
  { group: AdminGroup.Settings, showLabel: true, pinnedToBottom: true },
]
