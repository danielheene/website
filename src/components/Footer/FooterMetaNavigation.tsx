import { Suspense } from 'react'
import { draftMode } from 'next/headers'

import { META_NAVIGATION_SLUG } from '@/collections/NavMenus/constants'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

import { FooterMetaNavigationView } from './FooterMetaNavigationView'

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

  if (!menu?.entries?.length) return null

  return <FooterMetaNavigationView menu={menu} className={className} />
}
