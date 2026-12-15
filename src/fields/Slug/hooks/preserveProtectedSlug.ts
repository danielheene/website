import type { FieldHook } from 'payload'

import { get, isString } from 'lodash-es'

/**
 * Keeps the stored slug of a protected document on every update. Field access only filters the
 * REST and GraphQL APIs; the Local API skips it, so the hook carries the guarantee. A protected
 * document without a slug yet may still get one.
 */
export const preserveProtectedSlug =
  (protectedField: string): FieldHook =>
  ({ operation, originalDoc, previousValue, value }) => {
    const isProtected = get(originalDoc, protectedField) === true
    const hasSlug = isString(previousValue) && previousValue !== ''

    if (operation === 'update' && isProtected && hasSlug) return previousValue

    return value
  }
