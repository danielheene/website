import type { JSX } from 'react'

import { cn } from 'tailwind-variants'

import RichText from '@/components/RichText'
import type { HighlightedCodeMap } from '@/lib/shiki/codeBlockKey'
import type { HighlightBoxBlock as HighlightBoxBlockData } from '@/types/payload'

/**
 * Only the fields actually rendered, rather than the full block type — the
 * `RichText` converter receives `node.fields`, which omits `blockType`.
 */
type HighlightBoxProps = {
  className?: string
  highlightedCode?: HighlightedCodeMap
} & Pick<HighlightBoxBlockData, 'content' | 'title'>

/**
 * A primary-tinted callout with an optional mono label above its text. Synchronous and free of
 * server-only imports: `RichText` renders it on the client, where async components can't render.
 */
export const HighlightBox = ({
  className,
  title,
  content,
  highlightedCode,
}: HighlightBoxProps): JSX.Element => (
  <aside
    aria-label={title || undefined}
    className={cn([
      'my-8 rounded-md border border-primary/30 bg-primary/5 px-6 py-5 dark:bg-primary/15',
      className,
    ])}
  >
    {title && (
      <p className="mt-0 mb-3 font-mono text-xs font-bold tracking-widest text-primary uppercase dark:text-primary-300">
        {title}
      </p>
    )}
    <RichText
      data={content}
      highlightedCode={highlightedCode}
      className="text-sm [&_blockquote]:text-foreground [&_li]:my-1.5 [&_ol]:my-0 [&_p]:my-2 [&_ul]:my-0"
    />
  </aside>
)
