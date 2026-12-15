import type { FunctionComponent, ReactNode } from 'react'

import { ResetWrapper } from 'storybook/internal/components'
import { cn } from 'tailwind-variants'

interface SpecimenItemProps {
  title: string
  subtitle?: string
  children?: ReactNode
  /** Tile box height. Defaults to a size comfortable for shapes; pass `lg` for content that needs
   * more room to read, like shaders or animated gradients. */
  size?: 'default' | 'lg'
  /** Draws the example on a card surface; for content that needs an edge to read against. */
  framed?: boolean
}

/**
 * A single labeled example — the shared cell of the radii, aspect ratio, effect, motion, text and
 * icon foundation pages. Mirrors `ColorItem`'s title/subtitle layout but renders arbitrary content
 * instead of a swatch, straight on the page unless `framed`.
 */
export const SpecimenItem: FunctionComponent<SpecimenItemProps> = ({
  title,
  subtitle,
  children,
  size = 'default',
  framed = false,
}) => (
  <div className="m-3.75 inline-flex min-w-40 flex-[0_1_calc(16.66%-30px)] flex-col items-center">
    <div
      className={cn(
        'flex w-full items-center justify-center',
        framed && [
          'overflow-hidden rounded-md border border-border bg-card',
          'shadow-[0_1px_3px_color-mix(in_oklab,var(--color-black)_10%,transparent)]',
          'dark:shadow-[0_2px_5px_color-mix(in_oklab,var(--color-black)_20%,transparent)]',
        ],
        size === 'lg' ? 'h-56' : 'h-36',
      )}
    >
      {children}
    </div>
    <div className="mt-[1em] text-center font-mono text-sm leading-[1.2] font-bold text-foreground">
      {title}
    </div>
    {subtitle && (
      <div className="text-center font-mono text-xs text-foreground/40 dark:text-foreground/60">
        {subtitle}
      </div>
    )}
  </div>
)

interface SpecimenGalleryProps {
  children?: ReactNode
}

/** Grid wrapper for `SpecimenItem`s, a wrapping row of tiles. */
export const SpecimenGallery: FunctionComponent<SpecimenGalleryProps> = ({
  children,
  ...props
}) => (
  <ResetWrapper>
    <div {...props} className="docblock-specimengallery sb-unstyled flex flex-row flex-wrap">
      {children}
    </div>
  </ResetWrapper>
)
