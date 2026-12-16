import { isString } from 'lodash-es'

import type {
  UploadDisplay as UploadDisplayValue,
  UploadSize,
} from '@/fields/RichText/uploadDisplay'
import type { SupportedLanguage } from '@/lib/shiki'

/**
 * Shared Lexical rich-text node builders and deterministic-random helpers
 * for seed/fixture content generation.
 *
 * Node shapes mirror what the Lexical editor actually persists (verified
 * against existing documents). Text formats are a bitmask — see IS_* below,
 * matching src/components/RichText/nodeFormat.tsx.
 *
 * Ported from scripts/seed-blog.ts, which is retired once BlogPosts/
 * BlogTopics move to this module (see docs/superpowers/plans/
 * 2026-08-20-blog-and-pages-seed-realism.md).
 */

export const IS_BOLD = 1
export const IS_ITALIC = 1 << 1
export const IS_STRIKETHROUGH = 1 << 2
export const IS_UNDERLINE = 1 << 3
export const IS_CODE = 1 << 4
export const IS_SUBSCRIPT = 1 << 5
export const IS_SUPERSCRIPT = 1 << 6

export type TextFormat = number

/** Lexical's element alignment; `''` is the default (start). */
export type ElementFormat = '' | 'left' | 'center' | 'right' | 'justify'

export const text = (value: string, format: TextFormat = 0) => ({
  type: 'text',
  version: 1,
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text: value,
})

// oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- dev-only fixtures: generic Lexical nodes
export type InlineNode = ReturnType<typeof text> | Record<string, unknown>

export const paragraph = (
  children: InlineNode[] | string,
  format: ElementFormat = '',
  indent = 0,
) => ({
  type: 'paragraph',
  version: 1,
  direction: 'ltr',
  format,
  indent,
  textFormat: 0,
  textStyle: '',
  children: isString(children) ? [text(children)] : children,
})

export const heading = (
  value: InlineNode[] | string,
  tag: 'h2' | 'h3' | 'h4' = 'h2',
  format: ElementFormat = '',
) => ({
  type: 'heading',
  version: 1,
  direction: 'ltr',
  format,
  indent: 0,
  tag,
  children: isString(value) ? [text(value)] : value,
})

export const quote = (children: InlineNode[] | string) => ({
  type: 'quote',
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children: isString(children) ? [text(children)] : children,
})

/** A soft line break inside a paragraph (Shift+Enter). */
export const linebreak = () => ({
  type: 'linebreak',
  version: 1,
})

/** An inline Iconify icon, as `IconPickerFeature` stores it. */
export const icon = (iconName: string) => ({
  type: 'icon',
  version: 1,
  iconName,
})

/**
 * Custom-URL link node. `RichTextField`'s `LinkFeature`
 * (src/fields/RichText/index.ts) uses `linkFeatureFields` from
 * `src/fields/Link`, so a link node's `fields` are
 * `{ linkType, doc, url, newTab, text }`, and `text` (the label) is required.
 * The visible text is still the node's `children`; `text` repeats it, as the
 * editor does when a link is created from selected text.
 *
 * `doc` still has to be sent as `null` explicitly rather than omitted,
 * mirroring what the editor itself writes for a custom-URL link.
 */
export const link = (value: string, url: string, newTab = true, format: TextFormat = 0) => ({
  type: 'link',
  version: 3,
  direction: 'ltr',
  format: '',
  indent: 0,
  fields: {
    linkType: 'custom',
    doc: null,
    newTab,
    url,
    text: value,
  },
  children: [text(value, format)],
})

/** A link to a document of this site (`linkType: 'internal'`). */
export const internalLink = (
  value: string,
  relationTo: 'pages' | 'posts' | 'topics',
  id: string,
  format: TextFormat = 0,
) => ({
  type: 'link',
  version: 3,
  direction: 'ltr',
  format: '',
  indent: 0,
  fields: {
    linkType: 'internal',
    doc: { relationTo, value: id },
    newTab: false,
    text: value,
  },
  children: [text(value, format)],
})

type ListType = 'bullet' | 'number' | 'check'

/** A list nested in the item before it: Lexical stores it in a list item of its own. */
export type NestedList = { nested: ListItem[]; listType?: ListType }

type ListItem = string | InlineNode[] | NestedList

const isNestedList = (item: ListItem): item is NestedList => !isString(item) && !Array.isArray(item)

type ListNode = {
  type: 'list'
  version: number
  direction: 'ltr'
  format: ''
  indent: number
  listType: ListType
  start: number
  tag: 'ol' | 'ul'
  children: {
    type: 'listitem'
    version: number
    direction: 'ltr'
    format: ''
    indent: number
    value: number
    checked: boolean | undefined
    children: (InlineNode | ListNode)[]
  }[]
}

type ListOptions = {
  /** The first number of a numbered list. */
  start?: number
  /** The nesting depth, set by the builder for nested lists. */
  indent?: number
}

export const list = (
  items: ListItem[],
  listType: ListType,
  { start = 1, indent = 0 }: ListOptions = {},
): ListNode => ({
  type: 'list',
  version: 1,
  direction: 'ltr',
  format: '',
  indent,
  listType,
  start,
  tag: listType === 'number' ? 'ol' : 'ul',
  children: items.map((item, index) => ({
    type: 'listitem',
    version: 1,
    direction: 'ltr',
    format: '',
    indent,
    // as Lexical counts: an item that only wraps a nested list takes no number of its own
    value: start + items.slice(0, index).filter((previous) => !isNestedList(previous)).length,
    checked: listType === 'check' && !isNestedList(item) ? index % 2 === 0 : undefined,
    children: isNestedList(item)
      ? [list(item.nested, item.listType ?? listType, { indent: indent + 1 })]
      : isString(item)
        ? [text(item)]
        : item,
  })),
})

export const horizontalRule = () => ({
  type: 'horizontalrule',
  version: 1,
})

/** An upload's display fields (`uploadDisplayFields`): its own row or floated, and its width. */
export type UploadDisplay = {
  display: UploadDisplayValue
  size: UploadSize
}

/** An upload node; `format` aligns it (a floated upload goes right when aligned right). */
export const upload = (
  relationTo: 'images' | 'videos',
  value: string,
  fields: UploadDisplay | null = null,
  format: ElementFormat = '',
) => ({
  type: 'upload',
  version: 3,
  format,
  fields,
  relationTo,
  value,
})

/** A relationship node: an embedded reference to another document. */
export const relationship = (relationTo: 'pages' | 'posts' | 'topics', value: string) => ({
  type: 'relationship',
  version: 2,
  format: '',
  relationTo,
  value,
})

/** Lexical's `TableCellHeaderStates`. */
const HEADER_STATE = { None: 0, Row: 1, Column: 2, Both: 3 } as const

const headerState = (inHeaderRow: boolean, inHeaderColumn: boolean) => {
  if (inHeaderRow && inHeaderColumn) return HEADER_STATE.Both

  if (inHeaderRow) return HEADER_STATE.Row

  if (inHeaderColumn) return HEADER_STATE.Column

  return HEADER_STATE.None
}

/**
 * A table of plain-text cells. `headerRow` marks the first row as headers, `headerColumn` the
 * first column; the corner cell is then both.
 */
export const table = (
  rows: string[][],
  { headerRow = true, headerColumn = false }: { headerRow?: boolean; headerColumn?: boolean } = {},
) => ({
  type: 'table',
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children: rows.map((cells, rowIndex) => ({
    type: 'tablerow',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: cells.map((cell, cellIndex) => ({
      type: 'tablecell',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      colSpan: 1,
      rowSpan: 1,
      backgroundColor: null,
      headerState: headerState(headerRow && rowIndex === 0, headerColumn && cellIndex === 0),
      children: [paragraph(cell)],
    })),
  })),
})

/** A rich-text block node with the block's own `fields`. */
/** A block id as the editor writes one; `renderServerBlocks` finds a server-rendered block by it. */
// Web Crypto, so the builders also run in the browser (the Kitchen Sink story)
const blockId = () =>
  Array.from(globalThis.crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')

export const block = (
  blockType: string,
  // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- dev-only fixtures: each block's own fields
  fields: Record<string, unknown>,
) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: {
    id: blockId(),
    blockType,
    blockName: '',
    ...fields,
  },
})

export const codeBlock = (code: string, language: SupportedLanguage = 'typescript') => ({
  type: 'block',
  version: 2,
  format: '',
  fields: {
    blockType: 'CodeBlock',
    blockName: '',
    code,
    language,
  },
})

/**
 * Wraps nodes in a Lexical root. Returned loosely typed — callers cast the
 * result to whichever field's generated rich-text type they're assigning it
 * to (e.g. `root(nodes) as unknown as RichTextBlock['content']`).
 * Payload's generated rich-text type demands exact literal unions for
 * `direction`/`format` that every node builder above would otherwise have
 * to restate.
 */
// oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- dev-only fixtures: generic Lexical nodes
export const root = (children: Record<string, unknown>[]) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children,
  },
})

/**
 * Seeded PRNG (mulberry32) so a given seed string always produces the same
 * sequence: reruns stay idempotent and diffs remain reviewable, while each
 * generated document still gets a distinct structure.
 */
export const createRandom = (seed: string) => {
  let hash = 1779033703 ^ seed.length

  for (let index = 0; index < seed.length; index++) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 3432918353)
    hash = (hash << 13) | (hash >>> 19)
  }

  let state = hash >>> 0

  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Random = ReturnType<typeof createRandom>

export const pick = <T>(random: Random, items: readonly T[]): T =>
  items[Math.floor(random() * items.length)]

export const pickSome = <T>(random: Random, items: readonly T[], count: number): T[] =>
  [...items].sort(() => random() - 0.5).slice(0, count)

export const chance = (random: Random, probability: number) => random() < probability
