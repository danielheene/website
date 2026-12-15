import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type CollectionSlug as PayloadCollectionSlug,
} from 'payload'

const rejection = (id: number | string) =>
  new APIError(`Document ${id} is protected and cannot be deleted or trashed.`, 403)

/**
 * Collection access only filters the REST and GraphQL APIs, and the Local API skips it by
 * default, so these hooks refuse to delete or trash a protected document on every path.
 */
export const protectedDocumentHooks = (collection: PayloadCollectionSlug) => {
  const beforeChange: CollectionBeforeChangeHook = ({ data, operation, originalDoc }) => {
    const isTrashing = data.deletedAt !== null && data.deletedAt !== undefined

    if (operation === 'update' && isTrashing && originalDoc?.protected === true) {
      throw rejection(originalDoc.id)
    }

    return data
  }

  const beforeDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
    const doc = await req.payload.findByID({
      collection,
      id,
      depth: 0,
      draft: true,
      select: {
        protected: true,
      },
      trash: true,
      disableErrors: true,
      req,
    })

    if (doc !== null && 'protected' in doc && doc.protected === true) throw rejection(id)
  }

  return { beforeChange, beforeDelete }
}
