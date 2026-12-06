import { Suspense } from 'react'
import { draftMode } from 'next/headers'

import { FOOTER_NAVIGATION_COLUMN_SLUG_PATTERN } from '@/collections/NavMenus/constants'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

import { FooterNavGroupsView } from './FooterNavGroupsView'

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

  return <FooterNavGroupsView groups={navGroups ?? []} className={className} />
}
