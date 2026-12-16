'use client'

import type { StockSearchItem } from '@/components/AdminPanel/StockSearch'
import { isUnsplashConfigured } from '@/lib/unsplash/isConfigured'
import { searchPhotos } from '@/lib/unsplash/searchPhotos'
import type { UnsplashSearchResult } from '@/lib/unsplash/types'

import { SelectStockDrawer } from './SelectStockDrawer'

interface SelectUnsplashDrawerProps {
  slug: string
  /** The importing row's id, so its card can show a per-item pending state. */
  importingId: string | null
  onSelectAction: (result: UnsplashSearchResult) => void
}

const toItem = (photo: UnsplashSearchResult): StockSearchItem => ({
  id: photo.id,
  thumbUrl: photo.thumbUrl,
  description: photo.description,
  creditName: photo.photographerName,
})

/** Unsplash photo search as a hero-slide source for `AddSlideMenu`. */
export const SelectUnsplashDrawer = ({
  slug,
  importingId,
  onSelectAction,
}: SelectUnsplashDrawerProps) => (
  <SelectStockDrawer
    envVar="UNSPLASH_ACCESS_KEY"
    importingId={importingId}
    isConfigured={isUnsplashConfigured}
    noun="photo"
    onSelectAction={onSelectAction}
    search={searchPhotos}
    service="Unsplash"
    slug={slug}
    toItem={toItem}
  />
)

export default SelectUnsplashDrawer
