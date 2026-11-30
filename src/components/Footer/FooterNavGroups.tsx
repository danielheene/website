import { Suspense } from 'react'
import { draftMode } from 'next/headers'

import { cn } from 'tailwind-variants'

import { FOOTER_NAVIGATION_COLUMN_SLUG_PATTERN } from '@/collections/NavMenus/constants'
import { CMSLink } from '@/components/Link'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

interface FooterNavGroupsProps {
  className?: string
}

export const FooterNavGroups = (props: FooterNavGroupsProps) => (
  <Suspense>
    <FooterNavGroupsRenderer {...props} />
  </Suspense>
)

export const FooterNavGroupsRenderer = async ({ className }: FooterNavGroupsProps) => {
  const { isEnabled: isDraftModeEnabled } = await draftMode()

  const navGroups = await fetchNavMenusBySlugPattern({
    slugPattern: FOOTER_NAVIGATION_COLUMN_SLUG_PATTERN,
    draft: isDraftModeEnabled,
  })

  if (!navGroups) return null

  return (
    <div
      className={cn([
        'flex w-fit flex-col md:ml-auto md:flex-row',
        'gap-6 md:gap-8 lg:gap-10 xl:gap-12',
        className,
      ])}
    >
      {navGroups.map(({ id, title, entries }) => (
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
                'text-sm xl:text-lg',
                'text-current/75 no-underline hover:text-current',
                'font-pp-frama leading-snug font-medium tracking-wider',
              ])}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
