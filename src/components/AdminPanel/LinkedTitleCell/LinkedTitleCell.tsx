'use client'

import { isValidElement, type ReactNode } from 'react'
import type { CollectionSlug, Data } from 'payload'
import { formatAdminURL } from 'payload/shared'
import { EditIcon, Link, useConfig, useListDrawerContext, useTableColumns } from '@payloadcms/ui'

import { cn } from 'tailwind-variants'

import { useReportGroupSelection } from '@/components/AdminPanel/DocumentTasksMenu/groupSelection'
import { Icon } from '@/components/Icon'

type DrawerLinkProps = {
  onDrawerOpen?: (id: number | string, collectionSlug: CollectionSlug) => void
}

export type LinkedTitleCellProps = {
  title: ReactNode
  icon?: string
  collectionSlug: CollectionSlug
  rowData: Data
  /** Payload sets this only for the first visible column; every other column renders plain text. */
  link?: boolean
  /** Set by the collection's `admin.formatDocURL`. */
  linkURL?: string
  viewType?: string
}

/**
 * Title cell for a custom `Cell` component, which replaces Payload's `RenderDefaultCell` and
 * with it the placement handling this reproduces:
 * - list view: a link to the document
 * - list drawer (relationship/upload picker): a button selecting the document
 * - join field table: the title plus an edit button opening the document in a drawer
 * - any column but the first: plain text
 */
export const LinkedTitleCell = ({
  title,
  icon,
  collectionSlug,
  rowData,
  link,
  linkURL,
  viewType,
}: LinkedTitleCellProps) => {
  useReportGroupSelection()

  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()

  const { drawerSlug, onSelect } = useListDrawerContext()
  const { LinkedCellOverride } = useTableColumns()

  const content = (
    <span className="inline-flex min-w-0 items-center gap-2">
      {icon && <Icon name={icon} className="size-4 shrink-0" />}
      {/* an inline-flex box doesn't inherit the link's underline, so the title takes it itself */}
      <span className="min-w-0 truncate [a_&]:underline">{title}</span>
    </span>
  )

  if (!link) return content

  if (drawerSlug && onSelect) {
    return (
      <button
        type="button"
        className={cn('default-cell__first-cell', 'max-w-full')}
        onClick={() =>
          onSelect({
            collectionSlug,
            doc: rowData,
            docID: String(rowData.id),
          })
        }
      >
        {content}
      </button>
    )
  }

  // The join table passes its drawer opener only as a prop of the `DrawerLink` element it
  // renders in place of the default linked cell.
  const onDrawerOpen = isValidElement<DrawerLinkProps>(LinkedCellOverride)
    ? LinkedCellOverride.props.onDrawerOpen
    : undefined

  if (onDrawerOpen) {
    return (
      <div className="drawer-link">
        {content}
        <button
          type="button"
          className="drawer-link__doc-drawer-toggler"
          aria-label="Edit"
          onClick={() => onDrawerOpen(rowData.id, collectionSlug)}
        >
          <EditIcon />
        </button>
      </div>
    )
  }

  const href =
    linkURL ??
    formatAdminURL({
      adminRoute,
      path: `/collections/${collectionSlug}${viewType === 'trash' ? '/trash' : ''}/${encodeURIComponent(String(rowData.id))}`,
    })

  return (
    <Link href={href} prefetch={false}>
      {content}
    </Link>
  )
}
