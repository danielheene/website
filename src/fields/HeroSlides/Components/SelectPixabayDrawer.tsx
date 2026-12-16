'use client'

import { pixabayItem } from '@/components/AdminPanel/PixabaySearch'
import { isPixabayConfigured } from '@/lib/pixabay/isConfigured'
import { searchPixabayImages, searchPixabayVideos } from '@/lib/pixabay/search'
import type { PixabaySearchResult } from '@/lib/pixabay/types'

import { SelectStockDrawer } from './SelectStockDrawer'

interface SelectPixabayDrawerProps {
  slug: string
  kind: 'image' | 'video'
  /** The importing row's id: every result is disabled while one import runs. */
  importingId: string | null
  onSelectAction: (result: PixabaySearchResult) => void
}

/** Pixabay image or video search as a hero-slide source for `AddSlideMenu`. */
export const SelectPixabayDrawer = ({
  slug,
  kind,
  importingId,
  onSelectAction,
}: SelectPixabayDrawerProps) => (
  <SelectStockDrawer
    envVar="PIXABAY_API_KEY"
    importingId={importingId}
    isConfigured={isPixabayConfigured}
    noun={kind}
    onSelectAction={onSelectAction}
    search={kind === 'image' ? searchPixabayImages : searchPixabayVideos}
    service="Pixabay"
    slug={slug}
    toItem={pixabayItem}
  />
)
