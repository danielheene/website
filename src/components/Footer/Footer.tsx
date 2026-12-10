import { ServiceStatus } from '@/components/ServiceStatus'

import { FooterMetaNavigation } from './FooterMetaNavigation'
import { FooterNavGroups } from './FooterNavGroups'
import { FooterSocialLinks } from './FooterSocialLinks'
import { FooterThemeSwitch } from './FooterThemeSwitch'
import { SiteFooter } from './SiteFooter'

/** Each part loads its own data (menus, contact links, live status) behind its own Suspense boundary. */
export const Footer = () => (
  <SiteFooter
    themeSwitch={<FooterThemeSwitch />}
    socialLinks={<FooterSocialLinks />}
    navGroups={<FooterNavGroups />}
    status={<ServiceStatus className="md:mr-auto" />}
    metaNavigation={<FooterMetaNavigation className="md:ml-auto" />}
  />
)
