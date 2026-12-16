'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Data } from 'payload'
import { Button, toast, useDrawerSlug, useListDrawerContext, useModal } from '@payloadcms/ui'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import type { MediaCollectionSlug } from '@/types/collections'

import type { StockService } from './StockLogo'
import { StockSearchPanel } from './StockSearchPanel'
import { type StockSearchPage, useStockSearch } from './useStockSearch'

import './StockSearch.styles.css'

export interface StockSearchItem {
  id: string
  thumbUrl: string
  description: string
  creditName: string
  /** A short label over the thumbnail's corner, e.g. a video's duration. */
  badge?: string
}

export interface StockSearchDrawerProps {
  /** Unique per drawer on a page. */
  drawerSlug: string
  service: StockService
  /** What a result is: "photo", "image", "video". */
  noun: string
  /** The environment variable the "not configured" message names. */
  envVar: string
  collectionSlug: MediaCollectionSlug
  /** These three must keep their identity across renders (module-level functions). */
  isConfigured: () => Promise<boolean>
  search: (args: { query: string; page: number }) => Promise<StockSearchPage<StockSearchItem>>
  importItem: (id: string) => Promise<Data & { id: string }>
}

const identity = (item: StockSearchItem) => item

/**
 * Searches a stock media service and imports the picked result. A collection's list-menu item:
 * inside an upload field's picker drawer it hands the import to the field (`onSelect`), on the
 * collection's own list it refreshes the list.
 */
export const StockSearchDrawer = ({
  drawerSlug: drawerSlugBase,
  service,
  noun,
  envVar,
  collectionSlug,
  isConfigured,
  search,
  importItem,
}: StockSearchDrawerProps) => {
  const { openModal, closeModal } = useModal()
  const drawerSlug = useDrawerSlug(drawerSlugBase)
  const router = useRouter()
  // `isInDrawer` is false (and `onSelect` undefined) on the collection's own list view
  const { isInDrawer, onSelect } = useListDrawerContext()
  const stock = useStockSearch(search, isConfigured)
  const [importingId, setImportingId] = useState<string | null>(null)

  const handleImport = useCallback(
    async ({ id }: StockSearchItem) => {
      setImportingId(id)

      try {
        const doc = await importItem(id)

        toast.success(`Imported from ${service}.`)

        if (isInDrawer && onSelect) {
          onSelect({
            collectionSlug,
            doc,
            docID: doc.id,
          })
        } else {
          // the list view is server-rendered, so the new document shows only after a refresh
          router.refresh()
        }

        closeModal(drawerSlug)
      } catch (importError) {
        toast.error(extractErrorMessage(importError))
      } finally {
        setImportingId(null)
      }
    },
    [closeModal, collectionSlug, drawerSlug, importItem, isInDrawer, onSelect, router, service],
  )

  return (
    <>
      <Button type="button" buttonStyle="pill" size="small" onClick={() => openModal(drawerSlug)}>
        Search {service}…
      </Button>

      <StockSearchPanel
        envVar={envVar}
        noun={noun}
        onPick={(item) => void handleImport(item)}
        pendingId={importingId}
        service={service}
        slug={drawerSlug}
        stock={stock}
        toItem={identity}
      />
    </>
  )
}
