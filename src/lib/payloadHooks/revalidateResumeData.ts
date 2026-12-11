import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { RESUME_PAGE_SLUG } from '@/collections/Pages/constants'
import { generateContentPath } from '@/lib/generateContentPath'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { RESUME_TAGS } from '@/lib/revalidation/tags'
import { CollectionSlug } from '@/types/collections'

const revalidateResumeData = () =>
  revalidateCache({
    tags: RESUME_TAGS,
    paths: [generateContentPath(CollectionSlug.Pages, RESUME_PAGE_SLUG)],
    profile: 'immediate',
  })

// every résumé collection has drafts; previousDoc is empty on create
const isPublished = (doc?: { _status?: string | null }): boolean => doc?._status === 'published'

/** Clears the résumé caches when published résumé data changes, is unpublished or deleted. */
export const revalidateResumeDataHooks = {
  afterChange: (async ({ doc, previousDoc, context }) => {
    if (context.skipRevalidate) return doc

    // a draft save of an unpublished document changes nothing the cache holds
    if (!isPublished(doc) && !isPublished(previousDoc)) return doc

    await revalidateResumeData()

    return doc
  }) satisfies CollectionAfterChangeHook,
  afterDelete: (async ({ doc, context }) => {
    if (!context.skipRevalidate) await revalidateResumeData()

    return doc
  }) satisfies CollectionAfterDeleteHook,
}
