import Link from 'next/link'

import { isString } from 'lodash-es'
import { cn } from 'tailwind-variants'

import { Icon } from '@/components/Icon'
import { resolveLinkProps } from '@/fields/Link/lib/resolveLinkProps'
import type { LinkFieldDataLean } from '@/fields/Link/lib/resolveLinkTarget'

export interface LinkListProps {
  links: { id?: string | null; link: LinkFieldDataLean }[]
  /** The URL of the document being shown; its link is marked as the current page. */
  currentHref?: string
}

const BASE_URL = 'http://localhost'

/** The path of an href without a trailing slash, so `/a/`, `/a` and `https://site/a` match. */
const toPath = (href: string) => new URL(href, BASE_URL).pathname.replace(/(.)\/$/, '$1')

const isSameDocument = (href: string, currentHref: string) => {
  const target = new URL(href, BASE_URL)
  const current = new URL(currentHref, BASE_URL)

  // a relative href resolves against the placeholder base, so it matches any origin
  return (
    (target.origin === BASE_URL || target.origin === current.origin) &&
    toPath(href) === toPath(currentHref)
  )
}

/**
 * A sidebar link list, styled like the table of contents: the current page's link gets the
 * primary left border and the foreground color. Plain links rather than `CMSLink`, whose button
 * styles reset the border and the font.
 */
export const LinkList = ({ links, currentHref }: LinkListProps) => (
  <ul className="flex flex-col gap-1 border-l border-border">
    {links.map(({ id, link }) => {
      const linkProps = resolveLinkProps(link)

      if (!linkProps) return null

      const { href } = linkProps

      const isCurrent = !!currentHref && isString(href) && isSameDocument(href, currentHref)

      return (
        <li key={id}>
          <Link
            {...linkProps}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn([
              '-ml-px flex items-center gap-1.5 border-l py-1 pl-3 text-sm leading-snug transition-colors',
              isCurrent
                ? 'border-primary font-medium text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            ])}
          >
            {link.iconBefore && <Icon name={link.iconBefore} className="size-4 shrink-0" />}
            <span className={cn([link.iconOnly && 'sr-only'])}>{link.text}</span>
            {!link.iconOnly && link.iconAfter && (
              <Icon name={link.iconAfter} className="size-4 shrink-0" />
            )}
          </Link>
        </li>
      )
    })}
  </ul>
)
