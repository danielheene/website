/* oxlint-disable anti-slop/no-runtime-typeof, anti-slop/no-unknown-parameters, anti-slop/no-unknown-returns, anti-slop/no-unsafe-dictionary-type, anti-slop/no-known-value-widening -- walks the seeded Lexical JSON, whose nodes carry no schema to parse against */
import type { ReactNode } from 'react'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

import { isString } from 'lodash-es'

import { PostNavigation } from '@/components/PostNavigation'
import { isNonNullObject } from '@/lib/isNonNullObject'
import { kitchenSinkContent } from '@/lib/seed/kitchenSink'
import type { LexicalNode } from '@/lib/seed/postContent'
import { highlightCode } from '@/lib/shiki'
import { codeBlockKey, type HighlightedCodeMap } from '@/lib/shiki/codeBlockKey'

import deskSetup from '../assets/hero-samples/desk-setup.webp'
import forestRays from '../assets/hero-samples/forest-rays.webp'
import videoPoster from '../assets/video/forest-rays-poster.jpg'
import video from '../assets/video/forest-rays.mp4'

/** Ids the Kitchen Sink builders put in its nodes, replaced below with populated documents. */
const IMAGE_ID = 'story-image'
const VIDEO_ID = 'story-video'
const POST_ID = 'story-post'

const IMAGE = {
  id: IMAGE_ID,
  url: deskSetup.src,
  alt: 'A desk with a laptop and a lamp',
  width: 1600,
  height: 1099,
  mimeType: 'image/webp',
}

const VIDEO = {
  id: VIDEO_ID,
  url: video,
  width: 960,
  height: 540,
  mimeType: 'video/mp4',
  thumbnails: [{ value: { url: videoPoster.src } }],
}

const RELATED_POST = {
  id: POST_ID,
  slug: 'a-resume-engine',
  title: 'A résumé engine disguised as a personal site',
}

const isNode = (value: unknown): value is Record<string, unknown> => isNonNullObject(value)

/**
 * Fills in what a request at depth would populate: uploads, the related post of relationships
 * and internal links, and the feature cards' images. Every other node passes through.
 */
const populate = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(populate)

  if (!isNode(value)) return value

  const node = Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, populate(child)]),
  )

  if (node.type === 'upload' && isString(node.value))
    return { ...node, value: node.relationTo === 'videos' ? VIDEO : IMAGE }

  if (node.type === 'relationship' && node.value === POST_ID)
    return { ...node, value: RELATED_POST }

  if (isNode(node.doc) && node.doc.value === POST_ID)
    return { ...node, doc: { ...node.doc, value: RELATED_POST } }

  if ('size' in node && 'color' in node && node.image === IMAGE_ID) return { ...node, image: IMAGE }

  return node
}

const nodes = kitchenSinkContent({
  imageId: IMAGE_ID,
  video: () => VIDEO_ID,
  relatedPostId: POST_ID,
})

const populated = populate(nodes)

/** The Kitchen Sink post's content, populated as the post page receives it. */
export const KITCHEN_SINK: DefaultTypedEditorState = {
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    // SAFETY: `populate` keeps every node's shape and only fills in relation values
    children: populated as DefaultTypedEditorState['root']['children'],
  },
}

const blocksOf = (blockType: string): Record<string, unknown>[] => {
  const found: Record<string, unknown>[] = []

  const walk = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(walk)

    if (!isNode(value)) return

    if (value.type === 'block' && isNode(value.fields) && value.fields.blockType === blockType)
      found.push(value.fields)

    Object.values(value).forEach(walk)
  }

  walk(nodes satisfies LexicalNode[])

  return found
}

/** Shiki markup for every code block, as `highlightRichText` builds it on the server. */
export const highlightKitchenSink = async (): Promise<HighlightedCodeMap> => {
  const entries = await Promise.all(
    blocksOf('CodeBlock').map(async ({ code, language }) => {
      const source = isString(code) ? code : ''
      const lang = isString(language) ? language : undefined

      return [codeBlockKey(source, lang), await highlightCode({ code: source, language: lang })]
    }),
  )

  return Object.fromEntries(entries)
}

const LINK = {
  href: `/blog/post/${RELATED_POST.slug}`,
  media: { kind: 'static' as const, src: forestRays },
}

/**
 * The server-rendered blocks (`renderServerBlocks`): the post navigation, rendered with its view
 * from the block's own fields.
 */
export const KITCHEN_SINK_RENDERED_BLOCKS: Record<string, ReactNode> = Object.fromEntries(
  blocksOf('PostNavigationBlock').flatMap(({ id, previous, next }, index) => {
    if (!isString(id)) return []

    const link = (group: unknown) => {
      if (!isNode(group) || group.post !== POST_ID) return undefined

      return { ...LINK, title: isString(group.title) ? group.title : RELATED_POST.title }
    }

    return [
      [
        id,
        <PostNavigation
          key={id}
          className="my-10"
          label={`More articles, example ${index + 1}`}
          previous={link(previous)}
          next={link(next)}
        />,
      ],
    ]
  }),
)
