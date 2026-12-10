import type { CollectionAfterOperationHook, CollectionSlug } from 'payload'

import { enqueueGenerateResumeDocument } from '@/lib/actions/enqueueGenerateResumeDocument'

// generic so one hook fits each résumé collection's slug-typed hook list
export const generateResumeDocumentHook = async <TSlug extends CollectionSlug>({
  operation,
  req,
  result,
}: Parameters<CollectionAfterOperationHook<TSlug>>[0]) => {
  if (req.context?.skipGenerateResumeDocumentHook) return result

  if (['create', 'update', 'updateByID', 'delete', 'deleteByID'].includes(operation)) {
    await enqueueGenerateResumeDocument()
  }

  return result
}
