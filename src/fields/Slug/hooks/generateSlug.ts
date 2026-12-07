import type { FieldHook } from 'payload'

import { get, isString } from 'lodash-es'

import { generateSlug } from '@/lib/generateSlug'

/**
 * Generate a slug from the specified source field if no slug is set.
 *
 * Runs only on published documents to prevent premature slug generation
 * during drafts, avoiding unnecessary URL changes and redirects.
 */
export const generateSlugHook =
  (fieldToUse: string): FieldHook =>
  ({ data, operation, value }) => {
    const isPublished =
      (operation === 'create' || operation === 'update') && data?._status === 'published'

    const hasSlugValue = isString(value) && value?.trim() !== ''

    if (isPublished && !hasSlugValue) {
      const fieldData: unknown = get(data, fieldToUse)

      if (isString(fieldData) && fieldData.length > 0) {
        return generateSlug(fieldData)
      }
    }

    return value
  }
