/**
 * Whether a slug matches a pattern in which `*` stands for any run of characters (including none)
 * and everything else is literal, e.g. `footer-column-*`. Matched by hand rather than through a
 * `RegExp` built from the pattern.
 */
export const matchesSlugPattern = (slug: string, pattern: string): boolean => {
  const parts = pattern.split('*')

  if (parts.length === 1) return slug === pattern

  const head = parts[0]
  const tail = parts[parts.length - 1]
  const end = slug.length - tail.length

  if (end < head.length || !slug.startsWith(head) || !slug.endsWith(tail)) return false

  let index = head.length

  for (const part of parts.slice(1, -1)) {
    const found = slug.indexOf(part, index)

    if (found === -1 || found + part.length > end) return false

    index = found + part.length
  }

  return true
}
