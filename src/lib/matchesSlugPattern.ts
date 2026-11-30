/**
 * Whether a slug matches a pattern in which `*` stands for any run of characters (including none)
 * and everything else is literal, e.g. `footer-column-*`.
 */
export const matchesSlugPattern = (slug: string, pattern: string): boolean => {
  const parts = `^${pattern
    .split(/\*+/)
    .map((part) => part.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&'))
    .join('.*')}$`

  return new RegExp(parts).test(slug)
}
