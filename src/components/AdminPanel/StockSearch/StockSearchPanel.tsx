'use client'

import { useEffect, useRef } from 'react'
import { Button, Drawer, useModal, XIcon } from '@payloadcms/ui'

import { STOCK_LOGOS, type StockService } from './StockLogo'
import type { StockSearchItem } from './StockSearchDrawer'
import type { StockSearchState } from './useStockSearch'

export interface StockSearchPanelProps<TResult> {
  slug: string
  service: StockService
  /** What a result is: "photo", "image", "video". */
  noun: string
  /** The environment variable the "not configured" message names. */
  envVar: string
  stock: StockSearchState<TResult>
  toItem: (result: TResult) => StockSearchItem
  onPick: (result: TResult) => void
  /** The result being imported, marked on its thumbnail. */
  pendingId?: null | string
  disabled?: boolean
}

/**
 * The drawer of a stock media search (Unsplash, Pixabay): the service's logo as its title, a
 * search box, a two-column grid of results and "Load more". A docked panel (`payload.css`), and
 * closing it clears the search.
 */
export const StockSearchPanel = <TResult,>({
  slug,
  service,
  noun,
  envVar,
  stock,
  toItem,
  onPick,
  pendingId = null,
  disabled = false,
}: StockSearchPanelProps<TResult>) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const { closeModal, isModalOpen } = useModal()
  const isOpen = isModalOpen(slug)
  const { reset } = stock
  const Logo = STOCK_LOGOS[service]

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    } else {
      reset()
    }
  }, [isOpen, reset])

  const items = stock.results.map((result) => ({ result, item: toItem(result) }))

  return (
    <Drawer
      className="stock-search-drawer"
      Header={
        <div className="drawer__header">
          <h2 className="drawer__header__title">
            <Logo aria-hidden="true" className="h-6 w-auto" />
            <span className="sr-only">{`Search ${service}`}</span>
          </h2>
          <button
            aria-label="Close"
            className="drawer__header__close"
            onClick={() => closeModal(slug)}
            type="button"
          >
            <XIcon />
          </button>
        </div>
      }
      slug={slug}
      title={`Search ${service}`}
    >
      <div className="flex size-full flex-col gap-4">
        {stock.isConfigured === false ? (
          <p role="alert" className="text-sm text-destructive">
            {service} isn&apos;t configured. Set `{envVar}` to enable this.
          </p>
        ) : (
          <>
            <input
              ref={inputRef}
              aria-label={`Search ${service}`}
              className="payload-form-input w-full"
              onChange={(event) => stock.setQuery(event.target.value)}
              placeholder={`Search for a ${noun}…`}
              type="search"
              value={stock.query}
            />

            {stock.error && (
              <p role="alert" className="text-sm text-destructive">
                {stock.error}
              </p>
            )}

            {stock.isSearching && items.length === 0 && (
              <p className="text-sm text-muted-foreground">Searching…</p>
            )}

            {!stock.error && !stock.trimmed && (
              <p className="text-sm text-muted-foreground">Search for a {noun} to import.</p>
            )}

            {!stock.error && stock.trimmed && !stock.isSearching && items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No results for &quot;{stock.trimmed}&quot;.
              </p>
            )}

            {items.length > 0 && (
              <div className="flex min-h-0 flex-1 scrollbar-none flex-col gap-4 overflow-y-auto">
                <div className="grid grid-cols-2 gap-2">
                  {items.map(({ result, item }) => (
                    <button
                      aria-label={`${item.description || `${service} ${noun}`} by ${item.creditName}`}
                      className="stock-search-drawer__thumb"
                      disabled={disabled || pendingId !== null}
                      key={item.id}
                      onClick={() => onPick(result)}
                      type="button"
                    >
                      {/* oxlint-disable-next-line nextjs/no-img-element -- a search result's preview, served by the stock service while the drawer is open; only the import is stored */}
                      <img alt={item.description} loading="lazy" src={item.thumbUrl} />
                      {item.badge && (
                        <span className="stock-search-drawer__badge">{item.badge}</span>
                      )}
                      <span className="stock-search-drawer__credit">{item.creditName}</span>
                      {pendingId === item.id && (
                        <span className="stock-search-drawer__importing">Importing…</span>
                      )}
                    </button>
                  ))}
                </div>

                {stock.hasMore && (
                  <div className="flex justify-center">
                    <Button
                      buttonStyle="secondary"
                      disabled={stock.isSearching}
                      margin={false}
                      onClick={stock.loadMore}
                      type="button"
                    >
                      {stock.isSearching ? 'Loading…' : 'Load more'}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Drawer>
  )
}
