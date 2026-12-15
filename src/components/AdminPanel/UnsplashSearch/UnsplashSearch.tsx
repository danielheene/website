'use client'

import {
  StockSearchDrawer,
  type StockSearchItem,
  type StockSearchPage,
} from '@/components/AdminPanel/StockSearch'
import { importPhoto } from '@/lib/unsplash/importPhoto'
import { isUnsplashConfigured } from '@/lib/unsplash/isConfigured'
import { searchPhotos } from '@/lib/unsplash/searchPhotos'
import { CollectionSlug } from '@/types/collections'

const search = async (args: {
  query: string
  page: number
}): Promise<StockSearchPage<StockSearchItem>> => {
  const response = await searchPhotos(args)

  return {
    totalPages: response.totalPages,
    results: response.results.map((photo) => ({
      id: photo.id,
      thumbUrl: photo.thumbUrl,
      description: photo.description,
      creditName: photo.photographerName,
    })),
  }
}

const importItem = (photoId: string) => importPhoto({ photoId })

/** The `MediaImages` list-menu item that searches and imports Unsplash photos. */
export const UnsplashSearch = () => (
  <StockSearchDrawer
    collectionSlug={CollectionSlug.MediaImages}
    drawerSlug="unsplash-search"
    envVar="UNSPLASH_ACCESS_KEY"
    importItem={importItem}
    isConfigured={isUnsplashConfigured}
    noun="photo"
    search={search}
    service="Unsplash"
  />
)
