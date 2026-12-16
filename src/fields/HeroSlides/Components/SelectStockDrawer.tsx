'use client'

import { useModal } from '@payloadcms/ui'

import {
  type StockSearchItem,
  type StockSearchPage,
  StockSearchPanel,
  type StockService,
  useStockSearch,
} from '@/components/AdminPanel/StockSearch'

export interface SelectStockDrawerProps<TResult> {
  slug: string
  service: StockService
  /** What a result is: "photo", "image", "video". */
  noun: string
  /** The environment variable the "not configured" message names. */
  envVar: string
  /** The importing row's id: every result is disabled while one import runs. */
  importingId: string | null
  /** These two must keep their identity across renders (module-level functions). */
  search: (args: { query: string; page: number }) => Promise<StockSearchPage<TResult>>
  isConfigured: () => Promise<boolean>
  toItem: (result: TResult) => StockSearchItem
  onSelectAction: (result: TResult) => void
}

/**
 * A stock media search as a hero-slide source, in the same docked panel as the media lists'
 * `StockSearchDrawer`. It hands the picked result back to `AddSlideMenu`'s caller, which imports
 * it into an optimistic slide row.
 */
export const SelectStockDrawer = <TResult,>({
  slug,
  service,
  noun,
  envVar,
  importingId,
  search,
  isConfigured,
  toItem,
  onSelectAction,
}: SelectStockDrawerProps<TResult>) => {
  const { closeModal } = useModal()
  const stock = useStockSearch(search, isConfigured)

  return (
    <StockSearchPanel
      disabled={importingId !== null}
      envVar={envVar}
      noun={noun}
      onPick={(result) => {
        onSelectAction(result)
        closeModal(slug)
      }}
      service={service}
      slug={slug}
      stock={stock}
      toItem={toItem}
    />
  )
}
