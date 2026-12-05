import type { JSX } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo'
import type { FetchedNavMenu } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

import { MobileNav } from './MobileNav.client'

export interface SiteHeaderProps {
  /** The `header-navigation` menu's entries; without any the header shows the logo alone. */
  entries?: FetchedNavMenu['entries']
}

/** The page header's markup: logo, the menu inline from `md`, a burger menu below. */
export const SiteHeader = ({ entries }: SiteHeaderProps): JSX.Element => (
  // white over a hero backdrop, the page's foreground elsewhere (see `#header` in frontend.css)
  <header id="header" className={cn(['absolute top-0 z-50 h-20 w-full', 'text-foreground'])}>
    <nav className={cn(['container mt-4 h-16', 'flex flex-row items-center justify-between'])}>
      <Link href="/" className="flex h-10 items-center" aria-label="Home">
        <Logo variant="inline" color="inherit" className="hidden text-3xl md:block" />
        <Logo variant="square" color="inherit" className="block text-3xl md:hidden" />
      </Link>

      {entries?.length ? (
        <>
          <ul className="hidden list-disc flex-row items-center gap-8 md:flex">
            {entries.map(({ id, ...link }) => (
              <li key={id} className="flex h-10 items-center font-mono">
                <CMSLink {...link} className="text-2xl leading-none no-underline" />
              </li>
            ))}
          </ul>
          <MobileNav className="md:hidden">
            <ul className="flex flex-col gap-2">
              {entries.map(({ id, ...link }) => (
                <li key={id} className="font-mono">
                  <CMSLink {...link} className="block py-2 text-4xl leading-none no-underline" />
                </li>
              ))}
            </ul>
          </MobileNav>
        </>
      ) : null}
    </nav>
  </header>
)
