import type { DefaultNodeTypes, SerializedBlockNode } from '@payloadcms/richtext-lexical'
import {
  convertLexicalToHTML,
  type HTMLConverter,
  type HTMLConvertersFunction,
} from '@payloadcms/richtext-lexical/html'
import type {
  SerializedEditorState,
  SerializedLexicalNode,
} from '@payloadcms/richtext-lexical/lexical'

import type { LinkFieldDataLean } from '@/fields/Link/lib/resolveLinkTarget'
import { CUSTOM_URL_SLUG, resolveLinkTarget } from '@/fields/Link/lib/resolveLinkTarget'
import { generateContentURL } from '@/lib/generateContentURL'
import { isNonNullObject } from '@/lib/isNonNullObject'
import { BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'
import type { CodeBlock, LinkGroupBlock, TwoColumnContentBlock } from '@/types/payload'

/**
 *    Post content → HTML, for syndication
 *
 *    Feed readers render the HTML out of context: relative URLs resolve
 *    against the reader, not this site, and there is no CSS or JS. So this
 *    mirrors the frontend `RichText` converters' output, but as plain,
 *    self-contained markup with every URL made absolute — no highlighting,
 *    no icons, no wrappers that only exist for styling.
 */

type RichTextData = SerializedEditorState | null | undefined

type NodeOf<T extends DefaultNodeTypes['type']> = Extract<
  DefaultNodeTypes,
  {
    type: T
  }
>

const HTML_ESCAPES = new Map([
  ['&', '&amp;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
  ['"', '&quot;'],
  ["'", '&#39;'],
])

const escapeHTML = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPES.get(char) ?? char)

type UploadValue = {
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  thumbnails?: {
    value?: {
      url?: string | null
    } | null
  }[]
}

/** Resolves `url` against SERVER_URL; unparsable values are dropped. */
export const toAbsoluteUrl = (url: string | null | undefined): string | null => {
  if (!url) return null

  try {
    return new URL(url, process.env.SERVER_URL).toString()
  } catch {
    return null
  }
}

/** Absolute URL restricted to the given protocols, or null. */
const withProtocol = (url: string | null | undefined, protocols: string[]): string | null => {
  const absolute = toAbsoluteUrl(url)

  return absolute && protocols.includes(new URL(absolute).protocol) ? absolute : null
}

/**
 * Only http(s) and mailto links survive — the frontend renders these through
 * React, which refuses `javascript:` URLs; raw HTML in a feed gets no such
 * protection.
 */
const safeHref = (url: string | null | undefined): string | null =>
  withProtocol(url, ['http:', 'https:', 'mailto:'])

/** Media sources are fetched, never navigated to: http(s) only. */
const safeMediaUrl = (url: string | null | undefined): string | null =>
  withProtocol(url, ['http:', 'https:'])

const linkHref = (fields: LinkFieldDataLean | undefined): string | null => {
  const target = resolveLinkTarget(fields)

  if (!target) return null

  if (target.relationTo === CUSTOM_URL_SLUG) return safeHref(target.value)

  // only a populated reference carries a slug; a bare id cannot become a URL
  return isNonNullObject(target.value) && target.value.slug
    ? generateContentURL({
        collection: target.relationTo,
        slug: target.value.slug,
      })
    : null
}

const anchor = (href: string | null, children: string, newTab?: boolean | null): string =>
  href
    ? `<a href="${escapeHTML(href)}"${newTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>${children}</a>`
    : children

const linkConverter: HTMLConverter<NodeOf<'link'>> = ({ node, nodesToHTML }) =>
  anchor(
    // SAFETY: only doc.value is looser than LinkFieldDataLean, and linkHref reads it as unknown
    linkHref(node.fields as LinkFieldDataLean | undefined),
    nodesToHTML({
      nodes: node.children,
    }).join(''),
    node.fields?.newTab,
  )

const autolinkConverter: HTMLConverter<NodeOf<'autolink'>> = ({ node, nodesToHTML }) =>
  anchor(
    safeHref(node.fields?.url),
    nodesToHTML({
      nodes: node.children,
    }).join(''),
    node.fields?.newTab,
  )

/**
 * The frontend renders `images` and `videos` (the default converter only knows
 * Payload's built-in `media` collection). Anything else renders as nothing,
 * same as on the site.
 */
const uploadConverter: HTMLConverter<NodeOf<'upload'>> = ({ node }) => {
  // SAFETY: an upload value is the populated document or its id
  const value = node.value as UploadValue | string | undefined

  if (!isNonNullObject(value)) return ''

  const src = safeMediaUrl(value.url)

  if (!src) return ''

  const size = [
    value.width ? ` width="${escapeHTML(String(value.width))}"` : '',
    value.height ? ` height="${escapeHTML(String(value.height))}"` : '',
  ].join('')

  if (node.relationTo === CollectionSlug.MediaVideos) {
    const poster = safeMediaUrl(value.thumbnails?.[0]?.value?.url)

    return `<video src="${escapeHTML(src)}" controls preload="none"${
      poster ? ` poster="${escapeHTML(poster)}"` : ''
    }${size}></video>`
  }

  if (node.relationTo === CollectionSlug.MediaImages) {
    return `<img src="${escapeHTML(src)}" alt="${escapeHTML(value.alt ?? '')}"${size}/>`
  }

  return ''
}

/** Unwraps nodes that only matter on the site (and unknown ones) to their text. */
const passthroughConverter: HTMLConverter<
  SerializedLexicalNode & {
    children?: SerializedLexicalNode[]
  }
> = ({ node, nodesToHTML }) =>
  Array.isArray(node.children)
    ? nodesToHTML({
        nodes: node.children,
      }).join('')
    : ''

type PostNodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<CodeBlock>
  | SerializedBlockNode<TwoColumnContentBlock>
  | SerializedBlockNode<LinkGroupBlock>

const converters: HTMLConvertersFunction<PostNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: linkConverter,
  autolink: autolinkConverter,
  upload: uploadConverter,
  // decorative inline icons from the IconPicker feature. Functions, not '' —
  // an empty-string converter is falsy and falls through to "unknown node"
  icon: () => '',
  // not rendered by the frontend either
  relationship: () => '',
  unknown: passthroughConverter,
  blocks: {
    [BlockSlug.Code]: ({ node }) => {
      const language = node.fields?.language

      return `<pre><code${
        language ? ` class="language-${escapeHTML(language)}"` : ''
      }>${escapeHTML(node.fields?.code ?? '')}</code></pre>`
    },
    // columns collapse to consecutive sections — a reader has no grid
    [BlockSlug.TwoColumnContent]: ({ node }) =>
      [node.fields?.contentLeft, node.fields?.contentRight]
        .flatMap((column: RichTextData) => {
          const html = postContentToHtml(column)

          return html ? [`<div>${html}</div>`] : []
        })
        .join(''),
    [BlockSlug.LinkGroup]: ({ node }) => {
      const items = // SAFETY: the LinkGroup block's links field is an array of link fields
        (
          (node.fields?.links ?? []) as {
            link?: LinkFieldDataLean
          }[]
        )
          .map(({ link }) => {
            const href = linkHref(link)

            return href && link?.text
              ? `<li>${anchor(href, escapeHTML(link.text), link.newTab)}</li>`
              : ''
          })
          .filter(Boolean)

      return items.length > 0 ? `<ul>${items.join('')}</ul>` : ''
    },
  },
})

/**
 * Converts post rich text to feed-safe HTML. Expects relations (uploads,
 * internal links) to be populated — unpopulated ones are skipped rather than
 * emitted with a broken URL.
 */
export const postContentToHtml = (data: RichTextData): string => {
  if (!data?.root) return ''

  return convertLexicalToHTML({
    data,
    converters,
    disableContainer: true,
    disableIndent: true,
    disableTextAlign: true,
  }).trim()
}
