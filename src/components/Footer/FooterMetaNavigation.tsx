import { Suspense } from 'react'
import { draftMode } from 'next/headers'

import { cn } from 'tailwind-variants'

import { META_NAVIGATION_SLUG } from '@/collections/NavMenus/constants'
import { CMSLink } from '@/components/Link'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

interface FooterMetaNavigationProps {
  className?: string
}

export const FooterMetaNavigation = (props: FooterMetaNavigationProps) => (
  <Suspense>
    <FooterMetaNavigationRenderer {...props} />
  </Suspense>
)

export const FooterMetaNavigationRenderer = async ({ className }: FooterMetaNavigationProps) => {
  const { isEnabled: isDraftModeEnabled } = await draftMode()

  const [menu] =
    (await fetchNavMenusBySlugPattern({
      slugPattern: META_NAVIGATION_SLUG,
      draft: isDraftModeEnabled,
    })) ?? []

  const entries = menu?.entries ?? []

  if (!entries.length) return null

  return (
    <nav
      aria-label={menu.title}
      className={cn([
        'order-1 flex flex-col justify-center gap-x-4 md:order-2 md:flex-row md:flex-nowrap md:gap-x-2',
        'font-mono text-xs font-medium tracking-tight text-muted-foreground md:text-sm',
        className,
      ])}
    >
      {entries.map(({ id, ...link }) => (
        <div
          key={id}
          className={cn([
            'inline-flex flex-nowrap',
            'before:mr-2 before:font-bold md:not-first:before:content-["•"]',
            'whitespace-nowrap',
          ])}
        >
          <CMSLink
            {...link}
            className={cn([
              'mx-auto block min-h-8 md:mx-0 md:min-h-6',
              'items-center text-current/75 no-underline hover:text-current',
            ])}
          />
        </div>
      ))}
    </nav>
  )
}
