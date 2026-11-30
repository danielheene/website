import { draftMode } from 'next/headers'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { HEADER_NAVIGATION_SLUG } from '@/collections/NavMenus/constants'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

import { MobileNav } from './MobileNav.client'

export const Header = async () => {
  const { isEnabled: isDraftModeEnabled } = await draftMode()

  const [headerNavMenu] = await fetchNavMenusBySlugPattern({
    slugPattern: HEADER_NAVIGATION_SLUG,
    draft: isDraftModeEnabled,
  })

  return (
    <header
      id="header"
      className={cn([
        'absolute top-0 z-50 h-20 w-full text-foreground',
        // Over a hero (always the blue duotone) the header is white in both themes.
        // The token override is for the nav links, whose button styles read
        // `--color-foreground` directly.
        '[body:has([data-hero])_&]:text-white',
        '[body:has([data-hero])_&]:[--color-foreground:var(--color-white)]',
      ])}
    >
      <nav className={cn(['container mt-4 h-16', 'flex flex-row items-center justify-between'])}>
        <Link href="/" className="flex h-10 items-center" aria-label="Home">
          <Logo variant="inline" color="white" className="hidden text-3xl md:block" />
          <Logo variant="square" color="white" className="block text-3xl md:hidden" />
        </Link>

        {headerNavMenu?.entries && (
          <>
            <ul className="hidden list-disc flex-row items-center gap-8 md:flex">
              {headerNavMenu.entries.map(({ id, ...link }) => (
                <li key={id} className="flex h-10 items-center font-mono">
                  <CMSLink {...link} className="text-3xl leading-none no-underline" />
                </li>
              ))}
            </ul>
            <MobileNav className="md:hidden">
              <ul className="flex flex-col gap-6">
                {headerNavMenu.entries.map(({ id, ...link }) => (
                  <li key={id} className="font-mono">
                    <CMSLink {...link} className="text-4xl leading-none no-underline" />
                  </li>
                ))}
              </ul>
            </MobileNav>
          </>
        )}
      </nav>
    </header>
  )
}
