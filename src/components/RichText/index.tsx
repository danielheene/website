'use client'

import { createContext, type HTMLAttributes, type ReactNode, useContext } from 'react'
import type {
  DefaultNodeTypes,
  DefaultTypedEditorState,
  SerializedBlockNode,
  SerializedLinkNode,
} from '@payloadcms/richtext-lexical'
import {
  RichText as ConvertRichText,
  type JSXConverters,
  type JSXConvertersFunction,
  LinkJSXConverter,
  ListJSXConverter,
} from '@payloadcms/richtext-lexical/react'

import { isFunction, isString } from 'lodash-es'
import { cn } from 'tailwind-variants'

import { CodeBlockShell } from '@/blocks/CodeBlock/Renderer/CodeBlockShell'
import { FeatureCardsBlockRenderer } from '@/blocks/FeatureCardsBlock/Renderer'
import { HighlightBox } from '@/blocks/HighlightBoxBlock/Renderer/HighlightBox'
import { LinkGroupBlockRenderer } from '@/blocks/LinkGroupBlock/Renderer'
import { ResumeFeatureCardsBlockRenderer } from '@/blocks/ResumeFeatureCardsBlock/Renderer'
import { SERVER_RENDERED_BLOCK_SLUGS } from '@/blocks/serverRenderedBlockSlugs'
import { Columns } from '@/blocks/TwoColumnContentBlock/Renderer/Columns'
import { Icon } from '@/components/Icon'
import { ImageMedia } from '@/components/ImageMedia'
import { VideoMedia } from '@/components/VideoMedia'
import {
  UPLOAD_DISPLAY,
  UPLOAD_SIZE,
  type UploadDisplayFields,
  type UploadSize,
} from '@/fields/RichText/uploadDisplay'
import { createHeadingIdGenerator, lexicalNodeText } from '@/lib/extractHeadings'
import { generateContentPath } from '@/lib/generateContentPath'
import { isNonNullObject } from '@/lib/isNonNullObject'
import { codeBlockKey, type HighlightedCodeMap } from '@/lib/shiki/codeBlockKey'
import { type BlockData, BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'

import type { ClientRenderedBlockSlug } from './blockConverterSlugs'
import { linkConverter } from './linkConverter'
import { relationshipConverter } from './relationshipConverter'
import { tableConverter } from './tableConverter'

type NodeTypes = DefaultNodeTypes | SerializedBlockNode<BlockData>

type BlockConverters = NonNullable<JSXConverters<NodeTypes>['blocks']>

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  const { value, relationTo } = linkNode.fields.doc!

  if (!isNonNullObject(value)) {
    throw new Error('Expected value to be an object')
  }

  // site-relative: this converter also runs in the browser, where `SERVER_URL` is not defined
  return generateContentPath(
    relationTo,
    'slug' in value && isString(value.slug) ? value.slug : undefined,
  )
}

/** The upload's width; full width on phones, its chosen share of the column from `sm` up. */
const UPLOAD_WIDTH_CLASS: Record<UploadSize, string> = {
  [UPLOAD_SIZE.Full]: 'w-full',
  [UPLOAD_SIZE.TwoThirds]: 'w-full sm:w-2/3',
  [UPLOAD_SIZE.Half]: 'w-full sm:w-1/2',
  [UPLOAD_SIZE.Third]: 'w-full sm:w-1/3',
  [UPLOAD_SIZE.Quarter]: 'w-full sm:w-1/4',
}

// rendered image width per size, for `sizes`: the prose column is 46rem from `md` up
const UPLOAD_IMAGE_SIZES: Record<UploadSize, string> = {
  [UPLOAD_SIZE.Full]: '(min-width: 768px) 46rem, 100vw',
  [UPLOAD_SIZE.TwoThirds]: '(min-width: 768px) 31rem, (min-width: 640px) 67vw, 100vw',
  [UPLOAD_SIZE.Half]: '(min-width: 768px) 23rem, (min-width: 640px) 50vw, 100vw',
  [UPLOAD_SIZE.Third]: '(min-width: 768px) 16rem, (min-width: 640px) 34vw, 100vw',
  [UPLOAD_SIZE.Quarter]: '(min-width: 768px) 12rem, (min-width: 640px) 25vw, 100vw',
}

/**
 * The wrapper classes for an upload's display and size. A block sits on its own row, centred unless
 * the node is aligned left or right; an inline upload floats (right when aligned right or end,
 * otherwise left) so the following text wraps around it. `not-prose` keeps the typography plugin's
 * image margins from doubling the wrapper's own.
 */
const uploadLayoutClass = (fields: UploadDisplayFields | undefined, format: string | undefined) => {
  const size = fields?.size ?? UPLOAD_SIZE.Full
  const alignedRight = format === 'right' || format === 'end'
  const alignedLeft = format === 'left' || format === 'start'

  if (fields?.display === UPLOAD_DISPLAY.Inline) {
    return cn([
      'not-prose mb-6',
      UPLOAD_WIDTH_CLASS[size],
      alignedRight ? 'sm:float-right sm:ml-8' : 'sm:float-left sm:mr-8',
      'sm:mt-1 sm:mb-4',
    ])
  }

  return cn([
    'not-prose clear-both my-8',
    UPLOAD_WIDTH_CLASS[size],
    alignedLeft ? 'mr-auto' : alignedRight ? 'ml-auto' : 'mx-auto',
  ])
}

const buildJsxConverters =
  (
    highlightedCode: HighlightedCodeMap,
    headingIds?: string[],
    renderedBlocks: Record<string, ReactNode> = {},
    eagerImages = false,
  ): JSXConvertersFunction<NodeTypes> =>
  ({ defaultConverters }) => {
    /**
     * Heading ids follow document order. `headingIds` comes from the page-wide
     * `extractHeadings` run (see `RenderBlocks`), so ids stay unique across
     * blocks; without it the same rules run locally for this document alone.
     */
    const generateHeadingId = createHeadingIdGenerator()
    let headingIndex = 0

    // Document-order counter for checklist item input/label ids — the same
    // scheme as `headingIds` above, reset per render. Payload's own
    // `ListJSXConverter.listitem` generates these with `uuidv4()` on every
    // render, which is random and mismatches between server and client
    // hydration; a counter is deterministic for the same document.
    let checklistItemIndex = 0

    /**
     * Every block `CLIENT_RENDERED_BLOCK_SLUGS` lists, checked by the type. Each renders its
     * synchronous view: this runs on the client, where async Server Components can't render. The
     * nested editors (columns, highlight box) use the `markdown` variant, which offers no blocks,
     * so only the code block here needs highlighting ahead of time.
     */
    const clientBlocks: Pick<Required<BlockConverters>, ClientRenderedBlockSlug> = {
      // Shiki is server-only, so highlighting is resolved ahead of render by
      // `highlightRichText` and looked up here. A miss (a caller that did not
      // pre-highlight) degrades to plain code rather than breaking the block.
      [BlockSlug.Code]: ({ node }) => {
        const code = node.fields.code ?? ''

        return (
          <CodeBlockShell
            code={code}
            html={highlightedCode[codeBlockKey(code, node.fields.language)]}
            language={node.fields.language ?? undefined}
          />
        )
      },
      [BlockSlug.TwoColumnContent]: ({ node }) => <Columns {...node.fields} />,
      [BlockSlug.LinkGroup]: ({ node }) => <LinkGroupBlockRenderer {...node.fields} />,
      [BlockSlug.FeatureCards]: ({ node }) => (
        <FeatureCardsBlockRenderer {...node.fields} contained={false} />
      ),
      [BlockSlug.HighlightBox]: ({ node }) => <HighlightBox {...node.fields} />,
      // a page section inside a page's rich text, where the column sets its width
      [BlockSlug.ResumeFeatureCards]: ({ node }) => (
        <ResumeFeatureCardsBlockRenderer {...node.fields} contained={false} />
      ),
    }

    return {
      ...defaultConverters,
      ...LinkJSXConverter({
        internalDocToHref,
      }),
      ...ListJSXConverter,
      ...tableConverter,
      listitem: (args) => {
        const { node, parent } = args

        if ('listType' in parent && parent.listType === 'check') {
          const id = `checklist-item-${checklistItemIndex++}`
          const hasSubLists = node.children.some((child) => child.type === 'list')
          const children = args.nodesToJSX({ nodes: node.children })

          // A plain item holding a native, disabled checkbox: the checkbox announces its own
          // state. Payload's `role="checkbox"` on the item nests one control in another.
          return (
            <li
              className={cn([
                'list-item-checkbox',
                node.checked ? 'list-item-checkbox-checked' : 'list-item-checkbox-unchecked',
                hasSubLists && 'nestedListItem',
              ])}
              style={{ listStyleType: 'none' }}
              value={node.value}
            >
              {hasSubLists ? (
                children
              ) : (
                <>
                  <input checked={node.checked} disabled id={id} readOnly type="checkbox" />
                  <label htmlFor={id}>{children}</label>
                </>
              )}
            </li>
          )
        }

        return isFunction(ListJSXConverter.listitem)
          ? ListJSXConverter.listitem(args)
          : ListJSXConverter.listitem
      },
      link: linkConverter,
      relationship: relationshipConverter,
      /**
       * The default upload converter only handles Payload's built-in `media`
       * collection, so this project's `images` / `videos` collections render as
       * nothing. Both are handled explicitly here.
       */
      upload: (args) => {
        // SAFETY: a populated upload value is the media document; every field is read as optional
        const value = args.node.value as
          | {
              url?: string
              mimeType?: string
              alt?: string
              width?: number
              height?: number
            }
          | undefined

        if (!value?.url) return null

        // SAFETY: images and videos carry the fields `uploadDisplayFields` adds (`UploadFeature`
        // config), and every upload node has Lexical's `format`; older nodes may lack the fields
        const { fields, format } = args.node as {
          fields?: UploadDisplayFields
          format?: string
        }

        const layoutClass = uploadLayoutClass(fields, format)
        const size = fields?.size ?? UPLOAD_SIZE.Full

        // populated upload values don't carry mimeType, so the collection the node
        // points at is the reliable discriminator
        const relationTo = // SAFETY: upload nodes always serialize relationTo
          (
            args.node as {
              relationTo?: string
            }
          ).relationTo

        if (relationTo === CollectionSlug.MediaVideos) {
          const video = // SAFETY: upload nodes always serialize relationTo
            (
              args.node as {
                value?: {
                  thumbnails?: {
                    value?: {
                      url?: string
                      blurDataURL?: string
                    }
                  }[]
                  captions?: string | { url?: string | null } | null
                }
              }
            ).value

          // the first thumbnail is the poster frame produced by the
          // GenerateVideoThumbnails task; its blurDataURL drives the blur-up
          const thumbnail = video?.thumbnails?.[0]?.value

          // populated only when the rich text was loaded deep enough
          const captions = video?.captions
          const captionsURL = isNonNullObject(captions) ? captions.url : undefined

          return (
            <div className={layoutClass}>
              <VideoMedia
                url={value.url}
                thumbnailURL={thumbnail?.url}
                blurDataURL={thumbnail?.blurDataURL}
                captionsURL={captionsURL ?? undefined}
                width={value.width}
                height={value.height}
                className="w-full rounded-lg"
              />
            </div>
          )
        }

        if (relationTo === CollectionSlug.MediaImages && value.width && value.height) {
          return (
            <div className={layoutClass}>
              <ImageMedia
                url={value.url}
                alt={value.alt || ''}
                width={value.width}
                height={value.height}
                className="h-auto w-full rounded-lg"
                sizes={UPLOAD_IMAGE_SIZES[size]}
                loading={eagerImages ? 'eager' : 'lazy'}
                fetchPriority={eagerImages ? 'high' : undefined}
              />
            </div>
          )
        }

        return null
      },
      heading: ({ node, nodesToJSX }) => {
        const Tag = node.tag

        const children = nodesToJSX({
          nodes: node.children,
        })

        const title = lexicalNodeText(node).trim()

        if (!title) return <Tag>{children}</Tag>

        const id = headingIds?.[headingIndex++] ?? generateHeadingId(title)

        return <Tag id={id}>{children}</Tag>
      },
      /** Inline icon node inserted by the IconPicker Lexical feature. */
      icon: ({ node }) => {
        const iconName = // SAFETY: IconPicker serializes icon nodes with an optional iconName
          (
            node as {
              iconName?: string
            }
          ).iconName

        if (!iconName) return null

        return (
          <Icon
            name={iconName}
            className="inline-block size-[1.1em] align-[-0.15em] text-[1.1em]"
          />
        )
      },
      blocks: {
        ...clientBlocks,
        // Async Server Components, rendered ahead of time by
        // `renderServerBlocks`; a block without an entry renders nothing.
        ...Object.fromEntries(
          SERVER_RENDERED_BLOCK_SLUGS.map((slug) => [
            slug,
            ({ node }: { node: SerializedBlockNode<BlockData> }) =>
              renderedBlocks[node.fields.id] ?? null,
          ]),
        ),
      },
    }
  }

type Props = {
  // Payload's rich-text fields are nullable; nothing renders for an empty value, as in Payload's own renderer
  data: DefaultTypedEditorState | null | undefined
  enableProse?: boolean
  /**
   * Server-rendered Shiki markup from `highlightRichText`. Required for code
   * blocks to appear highlighted, since this is a Client Component and Shiki
   * cannot run here.
   */
  highlightedCode?: HighlightedCodeMap
  /** Precomputed heading ids, in document order — see `extractHeadings`. */
  headingIds?: string[]
  /** Server-rendered blocks by block id — see `renderServerBlocks`. */
  renderedBlocks?: Record<string, ReactNode>
  /**
   * Text in the first screen (a page hero): its images are likely LCP elements, so they load
   * eagerly. Rich text nested in its blocks (columns) inherits the setting.
   */
  eagerImages?: boolean
} & HTMLAttributes<HTMLDivElement>

const EagerImagesContext = createContext(false)

export function RichText(props: Props) {
  const {
    className,
    enableProse = true,
    highlightedCode = {},
    headingIds,
    renderedBlocks,
    eagerImages: eagerImagesFromProps,
    data,
    ...rest
  } = props

  const inheritedEagerImages = useContext(EagerImagesContext)
  const eagerImages = eagerImagesFromProps ?? inheritedEagerImages

  if (!data) return null

  return (
    <EagerImagesContext value={eagerImages}>
      <ConvertRichText
        converters={buildJsxConverters(highlightedCode, headingIds, renderedBlocks, eagerImages)}
        className={cn([
          // a new block formatting context, so floated (inline) uploads stay inside the text
          'payload-richtext flow-root max-w-none',
          enableProse && 'prose mx-auto',
          className,
        ])}
        data={data}
        {...rest}
      />
    </EagerImagesContext>
  )
}

export default RichText
