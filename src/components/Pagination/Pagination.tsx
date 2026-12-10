import { JSX } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import { SegmentedControl } from '@/components/SegmentedControl'

export interface PaginationProps {
  page: number
  totalPages: number
  /**
   * Builds the href for a page number, so the caller owns the URL scheme
   * (e.g. `?page=<n>` alongside whatever other params the listing carries).
   */
  pageHref: (page: number) => string
}

export const Pagination = ({ page, totalPages, pageHref }: PaginationProps): JSX.Element | null => {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Pagination"
      className={cn(['col-span-full mt-8 flex items-center justify-center gap-2 font-mono'])}
    >
      {page > 1 && (
        <Button size="icon-sm" variant="outline" asChild>
          <Link href={pageHref(page - 1)} rel="prev" aria-label="Previous page">
            <Icon name="material-symbols:arrow-back-ios-new" />
          </Link>
        </Button>
      )}
      <SegmentedControl
        aria-label="Pages"
        current="page"
        landmark={false}
        value={page}
        items={Array.from(
          {
            length: totalPages,
          },
          (_, index) => ({
            value: index + 1,
            label: index + 1,
            href: pageHref(index + 1),
          }),
        )}
      />
      {page < totalPages && (
        <Button size="icon-sm" variant="outline" asChild>
          <Link href={pageHref(page + 1)} rel="next" aria-label="Next page">
            <Icon name="material-symbols:arrow-forward-ios" />
          </Link>
        </Button>
      )}
    </nav>
  )
}
