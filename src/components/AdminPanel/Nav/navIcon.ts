import type { SanitizedCollectionConfig } from 'payload'

import { z } from 'zod'

const NavCustom = z.object({ navIcon: z.string().startsWith('<svg') })

/** The entity's `custom.navIcon` (`AdminNavCustom`), or undefined when it has none. */
export const readNavIcon = (custom: SanitizedCollectionConfig['custom']): string | undefined =>
  NavCustom.safeParse(custom).data?.navIcon

/** Shown for an entity without a `navIcon`: the collapsed nav shows icons only. */
export const FALLBACK_NAV_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h6l2 2h8q.825 0 1.413.588T22 8v10q0 .825-.587 1.413T20 20zm0-2h16V8h-8.825l-2-2H4zm0 0V6z"/></svg>'

/** A CSS `mask-image` of the SVG, so the icon takes the link's color without injecting markup. */
export const navIconMask = (svg: string): string =>
  `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
