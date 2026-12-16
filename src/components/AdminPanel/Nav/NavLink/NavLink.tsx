'use client'

import { type JSX } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { formatAdminURL } from 'payload/shared'
import { useConfig, useNav } from '@payloadcms/ui'

import './NavLink.styles.css'

import { cn } from 'tailwind-variants'

import { Tooltip } from '@/components/Tooltip'

import type { AdminNavEntry } from '../buildNavGroups'
import { FALLBACK_NAV_ICON, navIconMask } from '../navIcon'

type NavLinkProps = AdminNavEntry

export const NavLink = ({ slug, type, label, icon }: NavLinkProps): JSX.Element => {
  const pathname = usePathname()
  const { navOpen } = useNav()

  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()

  const href = formatAdminURL({
    adminRoute,
    path: `/${type}/${slug}`,
  })

  const active = pathname.startsWith(href)

  return (
    <Tooltip content={label} hidden={navOpen} side="right" align="center">
      <Link
        className={cn(['nav-link', navOpen && 'nav-link--open', active && 'nav-link--active'])}
        href={href}
        prefetch={false}
      >
        <span
          aria-hidden
          className="nav-link__icon"
          style={{ maskImage: navIconMask(icon ?? FALLBACK_NAV_ICON) }}
        />
        <span className="nav-link__label">{label}</span>
      </Link>
    </Tooltip>
  )
}
