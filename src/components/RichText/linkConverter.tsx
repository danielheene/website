import type { SerializedLinkNode } from '@payloadcms/richtext-lexical'
import type { JSXConverters } from '@payloadcms/richtext-lexical/react'

import type { LinkFieldDataLean } from '@/fields/Link/lib/resolveLinkTarget'
import { CUSTOM_URL_SLUG, resolveLinkTarget } from '@/fields/Link/lib/resolveLinkTarget'
import { generateContentPath } from '@/lib/generateContentPath'
import { isNonNullObject } from '@/lib/isNonNullObject'

/**
 * The `link` node converter. `LinkFeature()` (see `src/fields/RichText/index.ts`) swaps in
 * `LinkField().fields`, so `node.fields` carries the shape a standalone `LinkField` does and is
 * resolved through the same `resolveLinkTarget` helper `CMSLink` uses.
 */
export const linkConverter: JSXConverters<SerializedLinkNode>['link'] = ({ node, nodesToJSX }) => {
  // `node.fields` matches `LinkFieldDataLean` (see above), except `doc.value`
  // is untyped `JsonValue` rather than `resolveLinkTarget`'s narrower
  // `LinkReferenceValue` — close enough in shape for `resolveLinkTarget`
  // (which only reads `doc`/`url`), not close enough for a direct
  // assignment, hence the `unknown` hop.
  // SAFETY: only doc.value is looser than LinkFieldDataLean, and resolveLinkTarget reads it as unknown
  const fields = node.fields as LinkFieldDataLean | undefined

  const children = nodesToJSX({
    nodes: node.children,
  })

  if (!fields) return <>{children}</>

  const target = resolveLinkTarget(fields)

  if (!target) return <>{children}</>

  // Only a populated reference carries a slug; an unpopulated one is a
  // bare id, which cannot be turned into a URL. A site-relative path, not
  // `generateContentURL`: this runs in the browser too, where `SERVER_URL`
  // is not defined.
  const href =
    target.relationTo === CUSTOM_URL_SLUG
      ? target.value
      : isNonNullObject(target.value) && target.value.slug
        ? generateContentPath(target.relationTo, target.value.slug)
        : null

  if (!href) return <>{children}</>

  return (
    <a
      href={href}
      {...(fields.newTab
        ? {
            target: '_blank',
            rel: 'noopener noreferrer',
          }
        : {})}
    >
      {children}
    </a>
  )
}
