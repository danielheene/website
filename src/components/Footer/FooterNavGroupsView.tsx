import { cn } from 'tailwind-variants'

import { CMSLink } from '@/components/Link'
import type { FetchedNavMenu } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

export interface FooterNavGroupsViewProps {
  /** The `footer-navigation-col*` menus, one column each. */
  groups: Pick<FetchedNavMenu, 'id' | 'title' | 'entries'>[]
  className?: string
}

export const FooterNavGroupsView = ({ groups, className }: FooterNavGroupsViewProps) => {
  if (!groups.length) return null

  return (
    <div
      className={cn([
        'flex w-fit flex-col self-center md:ml-auto md:flex-row',
        'gap-6 md:gap-8 lg:gap-10 xl:gap-12',
        className,
      ])}
    >
      {groups.map(({ id, title, entries }) => (
        <div key={id} className="flex flex-col items-center md:items-start">
          <h3
            className={cn([
              'mb-3 font-mono text-lg font-medium text-primary',
              'md:mb-4 lg:mb-5 xl:text-2xl',
            ])}
          >
            {title}
          </h3>
          {entries?.map(({ id, ...link }) => (
            <CMSLink
              key={id}
              {...link}
              className={cn([
                'inline-flex min-h-10 items-center text-sm md:min-h-0 xl:text-lg',
                'text-current no-underline hover:text-current',
                'font-pp-frama leading-relaxed font-medium tracking-wider',
              ])}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
