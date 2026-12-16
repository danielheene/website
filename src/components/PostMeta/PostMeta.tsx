import type { JSX } from 'react'

import { format } from 'date-fns'
import { cn } from 'tailwind-variants'

export interface PostMetaProps {
  /** ISO date the post was created. */
  createdAt: string
  readingTime?: number | null
  className?: string
}

/** A post's date and reading time, the line above its text. */
export const PostMeta = ({ createdAt, readingTime, className }: PostMetaProps): JSX.Element => (
  <p
    className={cn([
      'flex flex-wrap items-center gap-2.5 font-mono text-sm text-muted-foreground',
      className,
    ])}
  >
    <time dateTime={createdAt}>{format(createdAt, 'MMMM d, yyyy')}</time>
    {!!readingTime && readingTime > 0 && (
      <>
        <span aria-hidden="true">·</span>
        <span>{readingTime} min read</span>
      </>
    )}
  </p>
)
