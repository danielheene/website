import { Suspense } from 'react'
import { cacheTag, cacheLife } from 'next/cache'

import { cn } from 'tailwind-variants'

import { CMSLink } from '@/components/Link'
import type { LinkFieldDataLean } from '@/fields/Link/lib/resolveLinkTarget'
import { fetchGlobalUserSettingsCached } from '@/lib/fetchers'
import { GlobalSlug } from '@/types/globals'

interface FooterSocialLinksProps {
  className?: string
}

type SocialLink = {
  id: string
  link: LinkFieldDataLean
}

// Typed as the link field, so `linkType` stays the literal `'custom'` instead of widening to string
const iconLink = (url: string, text: string, icon: string): LinkFieldDataLean => ({
  linkType: 'custom',
  url,
  text,
  iconBefore: icon,
  iconOnly: true,
  newTab: true,
})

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
    ...sameAs.map(({ id, name, url, icon }) => ({ id, link: iconLink(url, name, icon) })),
  ]

  return (
    <div className={cn('flex flex-col items-center gap-3 md:items-start', className)}>
      <p className="font-mono">Drop me a message:</p>
      {/* left-aligned, the first icon's button padding would indent it past the caption */}
      <nav className="flex flex-wrap items-center justify-center gap-1 md:ml-[-0.6875rem] md:justify-start">
        {socialLinks.map(({ link, id }) => (
          <CMSLink
            key={id}
            {...link}
            variant="ghost"
            size="icon-lg"
            // no border, not even on hover: the icon takes the brand colour on a muted ground
            className="transition-colors hover:[--button-border-color:var(--color-transparent)] hover:[--button-text-color:var(--color-primary)]"
          />
        ))}
      </nav>
    </div>
  )
}
