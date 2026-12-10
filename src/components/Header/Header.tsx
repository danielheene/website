import { draftMode } from 'next/headers'

import { HEADER_NAVIGATION_SLUG } from '@/collections/NavMenus/constants'
import { fetchNavMenusBySlugPattern } from '@/lib/fetchers/fetchNavMenusBySlugPattern'

import { SiteHeader } from './SiteHeader'

/** Loads the `header-navigation` menu (the draft in draft mode) for `SiteHeader`. */
export const Header = async () => {
  const { isEnabled: isDraftModeEnabled } = await draftMode()

  const [headerNavMenu] =
    (await fetchNavMenusBySlugPattern({
      slugPattern: HEADER_NAVIGATION_SLUG,
      draft: isDraftModeEnabled,
    })) ?? []

  return <SiteHeader entries={headerNavMenu?.entries} />
}
