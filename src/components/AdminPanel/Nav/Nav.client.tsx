'use client'

import type React from 'react'
import { useNav } from '@payloadcms/ui'

import { cn } from 'tailwind-variants'

import type { AdminNavGroup } from './buildNavGroups'
import { NavGroup } from './NavGroup'
import { NavHeader } from './NavHeader'

interface NavClientProps {
  groups: AdminNavGroup[]
  /**
   * Render the user-dependent footer slot
   *
   * Passed as a node so `Nav.tsx` can wrap only the user-resolving part in
   * `Suspense`; the nav shell and its grid column render immediately.
   */
  footer: React.ReactNode
}

export const NavClient = ({ groups, footer }: NavClientProps) => {
  const { hydrated, navOpen, navRef, shouldAnimate, setNavOpen } = useNav()
  const firstPinned = groups.find(({ pinnedToBottom }) => pinnedToBottom)

  return (
    <aside
      className={cn([
        'nav',
        navOpen && 'nav--open',
        shouldAnimate && 'nav--animate',
        hydrated && 'nav--hydrated',
      ])}
    >
      <div className="nav__content">
        <NavHeader />

        <nav className="nav__scroller" ref={navRef}>
          {groups.map((group) => (
            <NavGroup
              key={group.key}
              label={group.label}
              entries={group.entries}
              className={group === firstPinned ? 'mt-auto' : undefined}
            />
          ))}
        </nav>

        {footer}
      </div>
      <button
        type="button"
        className="nav__rail"
        onClick={() => setNavOpen(!navOpen)}
        aria-label="Toggle navigation"
      />
    </aside>
  )
}
