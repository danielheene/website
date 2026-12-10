import { COLLECTION_PREFIX_MAP } from '@/types/collections'

/**
 * Generates a content path based on the collection and slug
 * @param collection
 * @param slug
 */
export const generateContentPath = (collection: string, slug: string = ''): string => {
  // an unknown collection stringifies to "undefined", as generateContentPath.test.ts pins
  const prefixes: Record<string, string | undefined> = COLLECTION_PREFIX_MAP
  const prefix = String(prefixes[collection])
  const path = [prefix, slug]

  return path.reduce((acc, curr) => {
    if (curr !== 'home') {
      return acc.endsWith('/') ? `${acc}${curr}` : `${acc}/${curr}`
    }

    return acc
  }, '/')
}
