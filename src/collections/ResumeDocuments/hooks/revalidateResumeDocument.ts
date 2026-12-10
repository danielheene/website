import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { LATEST_RESUME_DOCUMENT_TAG } from '@/lib/fetchers/fetchLatestResumeDocument'
import { revalidateCache } from '@/lib/revalidation/revalidateCache'
import { CollectionSlug } from '@/types/collections'

/**
 * The cache tags holding a résumé document: its own slug and "latest", which `fetchDocumentBySlug`
 * also uses for `/resume/latest`. A new document only changes "latest".
 */
export const resumeDocumentTags = (slug: string | null | undefined, created = false): string[] =>
  created || !slug
    ? [LATEST_RESUME_DOCUMENT_TAG]
    : [LATEST_RESUME_DOCUMENT_TAG, `${CollectionSlug.ResumeDocuments}:${slug}`]

/**
 * Documents are mostly written by the `createResumeDocument` job on the standalone worker (the
 * thumbnails land in a later update), where `revalidateCache` goes through `/api/revalidate`.
 */
export const revalidateResumeDocumentHooks = {
  afterChange: (async ({ doc, operation, context }) => {
    if (context.skipRevalidate) return doc

    await revalidateCache({
      tags: resumeDocumentTags(doc.slug, operation === 'create'),
      profile: 'immediate',
    })

    return doc
  }) satisfies CollectionAfterChangeHook,
  afterDelete: (async ({ doc, context }) => {
    if (context.skipRevalidate) return doc

    await revalidateCache({
      tags: resumeDocumentTags(doc.slug),
      profile: 'immediate',
    })

    return doc
  }) satisfies CollectionAfterDeleteHook,
}
