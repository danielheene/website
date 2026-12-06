import { cn } from 'tailwind-variants'

import { CMSLink } from '@/components/Link'
import type { FetchedNavMenu } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

export interface FooterMetaNavigationViewProps {
  /** The `meta-navigation` menu: its title labels the landmark. */
  menu: Pick<FetchedNavMenu, 'title' | 'entries'>
  className?: string
}

export const FooterMetaNavigationView = ({ menu, className }: FooterMetaNavigationViewProps) => {
  const entries = menu.entries ?? []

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
              'items-center text-muted-foreground no-underline hover:text-foreground',
            ])}
          />
        </div>
      ))}
    </nav>
  )
}
