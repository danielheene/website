import { Suspense } from 'react'

import { cn } from 'tailwind-variants'

import { FOOTER_COLUMN_SLUG_PATTERN } from '@/collections/NavMenus/constants'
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
  const navGroups =
    (await fetchNavMenusBySlugPattern({ slugPattern: FOOTER_COLUMN_SLUG_PATTERN })) ?? []

  if (!navGroups.length) return null

  return (
    <div
      className={cn('grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-20', className)}
    >
      {navGroups.map(({ id, title, entries }) => (
        <div
          key={id}
          className="col-span-1 lg:nth-last-[1]:-col-end-1 lg:nth-last-[2]:-col-end-2 lg:nth-last-[3]:-col-end-3"
        >
          <h3 className="mb-(--footer-header-gap) h-(--footer-header-height) font-mono text-lg font-medium text-primary xl:text-2xl">
            {title}
          </h3>
          <ul className="ml-1 text-sm">
            {entries?.map(({ id, ...link }) => (
              <li key={id} className="text-current/75 hover:text-current">
                <CMSLink
                  {...link}
                  className="inline-flex min-h-8 items-center font-pp-frama text-sm leading-none font-medium tracking-wider no-underline md:min-h-6 xl:text-lg"
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
