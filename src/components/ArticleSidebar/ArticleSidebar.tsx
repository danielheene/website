import type { JSX, ReactNode } from 'react'

import { cn } from 'tailwind-variants'

export interface ArticleSidebarSection {
  /** Heading shown above the section; omit for an unlabelled block. */
  title?: string
  children: ReactNode
}

export interface ArticleSidebarProps {
  sections?: ArticleSidebarSection[]
  className?: string
}

/**
 * Article sidebar: sticky beside the content from `lg`, above it on smaller screens (two columns
 * on tablets), so the audio player and the table of contents stay reachable there too.
 */
export const ArticleSidebar = ({
  className,
  sections = [],
}: ArticleSidebarProps): JSX.Element | null => {
  if (sections.length === 0) return null

  return (
    <aside
      className={cn([
        'order-first grid h-fit shrink-0 gap-8 border-b border-border pb-8 md:grid-cols-2',
        'lg:sticky lg:top-24 lg:order-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:pb-0',
        className,
      ])}
    >
      {sections.map(({ title, children }, index) => (
        <section key={title ?? index}>
          {title && (
            <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
              {title}
            </p>
          )}
          <div className="mt-3">{children}</div>
        </section>
      ))}
    </aside>
  )
}
