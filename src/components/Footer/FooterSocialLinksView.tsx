import { cn } from 'tailwind-variants'

import { CMSLink } from '@/components/Link'
import type { LinkFieldDataLean } from '@/fields/Link/lib/resolveLinkTarget'

export type SocialLink = {
  id: string
  link: LinkFieldDataLean
}

// Typed as the link field, so `linkType` stays the literal `'custom'` instead of widening to string
export const iconLink = (url: string, text: string, icon: string): LinkFieldDataLean => ({
  linkType: 'custom',
  url,
  text,
  iconBefore: icon,
  iconOnly: true,
  newTab: true,
})

export interface FooterSocialLinksViewProps {
  links: SocialLink[]
  className?: string
}

export const FooterSocialLinksView = ({ links, className }: FooterSocialLinksViewProps) => {
  return (
    <div className={cn('flex flex-col items-center md:items-start', className)}>
      <h3 className={cn(['mb-3 font-mono text-lg font-medium', 'md:mb-4 lg:mb-5 xl:text-2xl'])}>
        Contact me via:
      </h3>
      <nav className="flex items-center justify-center gap-2 md:justify-start">
        {links.map(({ link, id }) => (
          <CMSLink
            key={id}
            {...link}
            variant="inverse"
            size="icon"
            className={cn([
              'bg-primary text-white',
              'hover:[--button-text-color:var(--color-primary)]',
              'rounded-full border-none transition-colors duration-100',
            ])}
          />
        ))}
      </nav>
    </div>
  )
}
