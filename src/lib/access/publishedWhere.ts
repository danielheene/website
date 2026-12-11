/**
 * Published documents only. Local-API reads run with `overrideAccess` and so
 * skip `authenticatedOrPublished`; they filter with this instead.
 */
export const PUBLISHED_WHERE = {
  _status: {
    equals: 'published' as const,
  },
}

/** Like `PUBLISHED_WHERE`, but also matches documents saved before drafts were enabled. */
export const PUBLISHED_OR_UNVERSIONED_WHERE = {
  or: [
    PUBLISHED_WHERE,
    {
      _status: {
        exists: false,
      },
    },
  ],
}
