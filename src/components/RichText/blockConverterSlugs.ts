import { BlockSlug } from '@/types/blocks'

/**
 * Rich-text blocks `RichText` renders itself, with a synchronous component of each block. The
 * converters in `index.tsx` are checked against this list; the ones whose renderer fetches data
 * are in `SERVER_RENDERED_BLOCK_SLUGS` instead.
 */
export const CLIENT_RENDERED_BLOCK_SLUGS = [
  BlockSlug.Code,
  BlockSlug.FeatureCards,
  BlockSlug.HighlightBox,
  BlockSlug.LinkGroup,
  BlockSlug.ResumeFeatureCards,
  BlockSlug.TwoColumnContent,
] as const

export type ClientRenderedBlockSlug = (typeof CLIENT_RENDERED_BLOCK_SLUGS)[number]
