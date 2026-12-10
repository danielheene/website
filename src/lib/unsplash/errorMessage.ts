import { isNonNullObject } from '@/lib/isNonNullObject'

/** The messages of an Unsplash error response (`{ errors: string[] }`), joined, or null. */
// oxlint-disable-next-line anti-slop/no-unknown-parameters -- parses an error response body
export const unsplashErrorMessage = (body: unknown): string | null =>
  isNonNullObject(body) && 'errors' in body && Array.isArray(body.errors)
    ? body.errors.join(', ')
    : null
