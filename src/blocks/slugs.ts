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
  BlockSlug.PostNavigation,
]

/** Blocks a page's `richText` layout offers on top of `RICHTEXT_BLOCK_SLUGS`. */
export const PAGE_RICHTEXT_EXTRA_BLOCK_SLUGS: BlockSlugValue[] = [
  BlockSlug.TwoColumnContent,
  BlockSlug.LegalAttributions,
  BlockSlug.LegalPublisherInformation,
  BlockSlug.ResumeFeatureCards,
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
  BlockSlug.PostNavigation,
  BlockSlug.RichText,
  BlockSlug.ResumeFeatureCards,
  BlockSlug.TrendingBlogPosts,
  ...PAGE_RESUME_BLOCK_SLUGS,
]

/** Blocks an article sidebar (`sidebar` of posts and rich-text pages) may use. */
export const SIDEBAR_BLOCK_SLUGS: BlockSlugValue[] = [
  BlockSlug.SidebarLinks,
  BlockSlug.SidebarNavMenu,
]
