import { Suspense } from 'react'
import { cacheTag, cacheLife } from 'next/cache'

import { fetchGlobalUserSettingsCached } from '@/lib/fetchers'
import { GlobalSlug } from '@/types/globals'

import { FooterSocialLinksView, iconLink, type SocialLink } from './FooterSocialLinksView'

interface FooterSocialLinksProps {
  className?: string
}

export const FooterSocialLinks = (props: FooterSocialLinksProps) => (
  <Suspense>
    <FooterSocialLinksRenderer {...props} />
  </Suspense>
)

export const FooterSocialLinksRenderer = async ({ className }: FooterSocialLinksProps) => {
  'use cache'
  cacheTag(GlobalSlug.GlobalUserSettings)
  cacheLife('max')

  const { phoneNumber, email, sameAs = [] } = await fetchGlobalUserSettingsCached()

  const socialLinks: SocialLink[] = [
    ...(email ? [{ id: 'email', link: iconLink(`mailto:${email}`, 'Email', 'mail') }] : []),
    ...(phoneNumber?.uri
      ? [{ id: 'phoneNumber', link: iconLink(phoneNumber.uri, 'Phone Number', 'phone') }]
      : []),
    ...(sameAs ?? []).flatMap(({ id, name, url, icon }) =>
      id && url ? [{ id, link: iconLink(url, name ?? '', icon ?? '') }] : [],
    ),
  ]

  return <FooterSocialLinksView links={socialLinks} className={className} />
}
