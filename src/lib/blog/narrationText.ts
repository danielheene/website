import { createHash } from 'node:crypto'

/* oxlint-disable anti-slop/no-runtime-typeof -- walks stored Lexical JSON, whose nodes carry no schema to parse against */

type LexicalNode = {
  type?: unknown
  text?: unknown
  children?: unknown
}

// Code, embeds and media don't read aloud; their surrounding text carries the article.
const SKIPPED_NODES = new Set(['block', 'inlineBlock', 'upload', 'horizontalrule', 'code'])

const INLINE_BREAKS = new Set(['linebreak', 'tab'])

const isNode = (value: unknown): value is LexicalNode =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const childrenOf = (node: LexicalNode): LexicalNode[] =>
  Array.isArray(node.children) ? node.children.filter(isNode) : []

const inlineText = (node: LexicalNode): string => {
  if (typeof node.type === 'string' && SKIPPED_NODES.has(node.type)) return ''

  if (node.type === 'text' && typeof node.text === 'string') return node.text

  if (typeof node.type === 'string' && INLINE_BREAKS.has(node.type)) return ' '

  return childrenOf(node).map(inlineText).join('')
}

// A container holding other block nodes (a list, a quote with paragraphs) rather than text.
const holdsBlocks = (node: LexicalNode): boolean =>
  childrenOf(node).some((child) => child.type === 'listitem' || child.type === 'paragraph')

const collectParagraphs = (node: LexicalNode, out: string[]) => {
  if (typeof node.type === 'string' && SKIPPED_NODES.has(node.type)) return

  if (node.type === 'root' || holdsBlocks(node)) {
    for (const child of childrenOf(node)) collectParagraphs(child, out)

    return
  }

  const text = inlineText(node).replace(/\s+/g, ' ').trim()

  if (!text) return

  // headings and list items often lack end punctuation, which the voice needs to pause
  out.push(/[.!?:;]$/.test(text) ? text : `${text}.`)
}

/** A post read aloud: its title, then one line per paragraph, heading or list item. */
export const postNarrationText = (post: { title?: string | null; content?: unknown }): string => {
  const paragraphs: string[] = []
  // SAFETY: only `root` is read, and `isNode` checks it before the walk
  const content = post.content as { root?: unknown } | null | undefined

  if (isNode(content?.root)) collectParagraphs(content.root, paragraphs)

  if (paragraphs.length === 0) return ''

  const title = post.title?.trim()

  return [title ? (/[.!?]$/.test(title) ? title : `${title}.`) : null, ...paragraphs]
    .filter(Boolean)
    .join('\n')
}

/** Identifies a narration, so a save only regenerates the audio when the narrated text changed. */
export const narrationHash = (text: string): string =>
  createHash('sha256').update(text).digest('hex')
