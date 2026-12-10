'use client'

import Link from 'next/link'
import type { CollectionSlug } from 'payload'
import { useListDrawerContext } from '@payloadcms/ui'

import { cn } from 'tailwind-variants'

import { useReportGroupSelection } from '@/components/AdminPanel/DocumentTasksMenu/groupSelection'
import { Icon } from '@/components/Icon'

import { Thumbnail } from '../Thumbnail'

// oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- Payload's list row of any collection, handed back to the drawer's onSelect
export type CellRowDoc = Record<string, unknown>

type CellWithThumbnailClientProps = {
  thumbnailURL: string
  titleValue: string
  collectionSlug: CollectionSlug
  // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- see CellRowDoc
  doc: CellRowDoc
  docID: string
}

export const CellWithThumbnailClient = ({
  thumbnailURL,
  titleValue,
  collectionSlug,
  docID,
  doc,
}: CellWithThumbnailClientProps) => {
  const { onSelect, isInDrawer } = useListDrawerContext()

  useReportGroupSelection()

  const sharedStyles = cn([
    'mx-0 my-[-10px] w-full p-0',
    'flex items-center gap-4',
    'border-0 bg-transparent',
    'cursor-pointer',
    doc.featured && 'font-medium',
  ])

  const innerContent = (
    <>
      <Thumbnail thumbnailURL={thumbnailURL} />
      <span>{titleValue}</span>
      {doc.featured && (
        <Icon name="material-symbols:star" className="size-4 shrink-0" aria-label="Featured" />
      )}
    </>
  )

  return (
    <>
      {isInDrawer && onSelect ? (
        <button
          type="button"
          onClick={() =>
            onSelect({
              collectionSlug,
              doc,
              docID,
            })
          }
          className={cn([sharedStyles])}
        >
          {innerContent}
        </button>
      ) : (
        <Link href={`/admin/collections/${collectionSlug}/${docID}`} className={cn([sharedStyles])}>
          {innerContent}
        </Link>
      )}
    </>
  )
}

export default CellWithThumbnailClient
