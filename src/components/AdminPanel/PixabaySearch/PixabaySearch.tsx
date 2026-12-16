'use client'

import {
  StockSearchDrawer,
  type StockSearchItem,
  type StockSearchPage,
} from '@/components/AdminPanel/StockSearch'
import { importPixabayImage, importPixabayVideo } from '@/lib/pixabay/import'
import { isPixabayConfigured } from '@/lib/pixabay/isConfigured'
import { searchPixabayImages, searchPixabayVideos } from '@/lib/pixabay/search'
import type { PixabaySearchResponse } from '@/lib/pixabay/types'
import { CollectionSlug } from '@/types/collections'

import { pixabayItem } from './pixabayItem'

const toPage = (response: PixabaySearchResponse): StockSearchPage<StockSearchItem> => ({
  totalPages: response.totalPages,
  results: response.results.map(pixabayItem),
})

const searchImages = async (args: { query: string; page: number }) =>
  toPage(await searchPixabayImages(args))

const searchVideos = async (args: { query: string; page: number }) =>
  toPage(await searchPixabayVideos(args))

const importImage = (id: string) => importPixabayImage({ id })

const importVideo = (id: string) => importPixabayVideo({ id })

/** The `MediaImages` list-menu item that searches and imports Pixabay images. */
export const PixabayImageSearch = () => (
  <StockSearchDrawer
    collectionSlug={CollectionSlug.MediaImages}
    drawerSlug="pixabay-image-search"
    envVar="PIXABAY_API_KEY"
    importItem={importImage}
    isConfigured={isPixabayConfigured}
    noun="image"
    search={searchImages}
    service="Pixabay"
  />
)

/** The `MediaVideos` list-menu item that searches and imports Pixabay videos. */
export const PixabayVideoSearch = () => (
  <StockSearchDrawer
    collectionSlug={CollectionSlug.MediaVideos}
    drawerSlug="pixabay-video-search"
    envVar="PIXABAY_API_KEY"
    importItem={importVideo}
    isConfigured={isPixabayConfigured}
    noun="video"
    search={searchVideos}
    service="Pixabay"
  />
)
