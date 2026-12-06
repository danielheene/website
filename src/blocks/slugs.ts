import { BlockSlug, BlockSlugValue } from '@/types/blocks'

/**
 * The slug lists live apart from the block configs: `RichTextField` reads them, and the block
 * configs import `RichTextField`, so a list in `index.ts` would close an import cycle.
 */

/** Blocks offered by the rich-text editor's BlocksFeature. */
export const RICHTEXT_BLOCK_SLUGS: BlockSlugValue[] = [
  BlockSlug.Code,
  BlockSlug.FeatureCards,
  BlockSlug.HighlightBox,
  BlockSlug.LinkGroup,
]

/** Page sections offered only on the résumé page. */
export const PAGE_RESUME_BLOCK_SLUGS: BlockSlugValue[] = [
  BlockSlug.ResumeAboutMe,
  BlockSlug.ResumeContact,
  BlockSlug.ResumeCustomers,
  BlockSlug.ResumeDownloads,
  BlockSlug.ResumeExperience,
  BlockSlug.ResumeProjects,
]

/** Blocks a `sections` page may use. */
export const PAGE_BLOCK_SLUGS: BlockSlugValue[] = [
  BlockSlug.Code,
  BlockSlug.FeatureCards,
  BlockSlug.HighlightBox,
  BlockSlug.RichText,
  BlockSlug.ResumeFeatureCards,
  BlockSlug.TrendingBlogPosts,
  ...PAGE_RESUME_BLOCK_SLUGS,
]
