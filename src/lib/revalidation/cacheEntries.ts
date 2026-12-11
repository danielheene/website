import { resumeDocumentTags } from '@/collections/ResumeDocuments/hooks/revalidateResumeDocument'
import { generateContentPath } from '@/lib/generateContentPath'
import { type ContentCollection, contentTags, MEDIA_USAGE_TAGS } from '@/lib/revalidation/tags'
import { CollectionSlug } from '@/types/collections'

export type CacheEntries = {
  tags: string[]
  paths: string[]
}

const isContentCollection = (collection: string): collection is ContentCollection =>
  collection === CollectionSlug.Pages ||
  collection === CollectionSlug.BlogPosts ||
  collection === CollectionSlug.BlogTopics

/** The cache tags and paths that hold a document of the collection. */
export const cacheEntriesFor = (collection: string, slug: string | null): CacheEntries => {
  if (isContentCollection(collection)) {
    return {
      tags: contentTags(collection),
      paths: slug ? [generateContentPath(collection, slug)] : [],
    }
  }

  if (collection === CollectionSlug.ResumeDocuments) {
    return { tags: resumeDocumentTags(slug), paths: [] }
  }

  // media: documents embed their url, alt and credits
  return { tags: [collection, ...MEDIA_USAGE_TAGS], paths: [] }
}
