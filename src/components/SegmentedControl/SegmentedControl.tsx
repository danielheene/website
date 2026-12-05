import type { JSX, ReactNode } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { Button, type ButtonProps } from '@/components/Button'

export interface SegmentedControlItem<TValue extends string | number> {
  value: TValue
  label: ReactNode
  /** Links the segment to a URL; without it the segment is a button calling `onValueChange`. */
  href?: string
  ariaLabel?: string
}

export interface SegmentedControlProps<TValue extends string | number> {
  items: SegmentedControlItem<TValue>[]
  value: TValue
  onValueChange?: (value: TValue) => void
  'aria-label': string
  size?: Extract<ButtonProps['size'], 'xs' | 'sm' | 'default'>
  /**
   * The selected segment's look: `default` is the brand fill, `inverse` stays visible on a
   * brand-colored backdrop.
   */
  activeVariant?: Extract<ButtonProps['variant'], 'default' | 'inverse'>
  /** `aria-current` of a selected link segment: `page` for pagination, `true` for a filter. */
  current?: 'page' | 'true'
  /** Link segments form a `nav` landmark unless the control sits inside one already. */
  landmark?: boolean
  className?: string
}

const ON_BRAND_OUTLINE = cn([
  '[--button-text-color:var(--color-primary-foreground)] hover:[--button-text-color:var(--color-primary-foreground)]',
  '[--button-border-color:color-mix(in_oklch,var(--color-primary-foreground)_50%,var(--color-transparent))]',
  'hover:[--button-border-color:var(--color-primary-foreground)]',
  'hover:[--button-background-color:color-mix(in_oklch,var(--color-primary-foreground)_15%,var(--color-transparent))]',
])

/**
 * A row of mutually exclusive options (sort order, page number, language), each a `Button`: the
 * selected one filled, the rest outlined. Link segments navigate, button segments report the choice.
 */
export const SegmentedControl = <TValue extends string | number>({
  items,
  value,
  onValueChange,
  'aria-label': ariaLabel,
  size = 'sm',
  activeVariant = 'default',
  current = 'true',
  landmark = true,
  className,
}: SegmentedControlProps<TValue>): JSX.Element => {
  const isLandmark = landmark && items.some((item) => item.href !== undefined)
  const Container = isLandmark ? 'nav' : 'div'

  // `outline` draws in the foreground color, which a brand backdrop swallows in light mode
  const unselectedClassName = activeVariant === 'inverse' ? ON_BRAND_OUTLINE : undefined

  return (
    <Container
      aria-label={ariaLabel}
      role={isLandmark ? undefined : 'group'}
      className={cn(['flex flex-wrap items-center gap-2 font-mono', className])}
    >
      {items.map((item) => {
        const isSelected = item.value === value
        const variant = isSelected ? activeVariant : 'outline'
        const segmentClassName = isSelected ? undefined : unselectedClassName

        if (item.href !== undefined) {
          return (
            <Button
              key={item.value}
              size={size}
              variant={variant}
              className={segmentClassName}
              asChild
            >
              <Link
                href={item.href}
                aria-label={item.ariaLabel}
                aria-current={isSelected ? current : undefined}
              >
                {item.label}
              </Link>
            </Button>
          )
        }

        return (
          <Button
            key={item.value}
            size={size}
            variant={variant}
            className={segmentClassName}
            aria-label={item.ariaLabel}
            aria-pressed={isSelected}
            onClick={() => onValueChange?.(item.value)}
          >
            {item.label}
          </Button>
        )
      })}
    </Container>
  )
}
