import type { BlockSlug as RegisteredBlockSlug } from 'payload'

import { CodeBlock } from './CodeBlock'
import { FeatureCardsBlock } from './FeatureCardsBlock'
import { HighlightBoxBlock } from './HighlightBoxBlock'
import { LegalAttributionsBlock } from './LegalAttributionsBlock'
import { LegalPublisherInformationBlock } from './LegalPublisherInformationBlock'
import { LinkGroupBlock } from './LinkGroupBlock'
import { PostNavigationBlock } from './PostNavigationBlock'
import { ResumeAboutMeBlock } from './ResumeAboutMeBlock'
import { ResumeContactBlock } from './ResumeContactBlock'
import { ResumeCustomersBlock } from './ResumeCustomersBlock'
import { ResumeDownloadsBlock } from './ResumeDownloadsBlock'
import { ResumeExperienceBlock } from './ResumeExperienceBlock'
import { ResumeFeatureCardsBlock } from './ResumeFeatureCardsBlock'
import { ResumeProjectsBlock } from './ResumeProjectsBlock'
import { RichTextBlock } from './RichTextBlock'
import { SidebarLinksBlock } from './SidebarLinksBlock'
import { SidebarNavMenuBlock } from './SidebarNavMenuBlock'
import { TrendingBlogPostsBlock } from './TrendingBlogPostsBlock'
import { TwoColumnContentBlock } from './TwoColumnContentBlock'

export const BLOCKS = [
  /* general blocks */
  CodeBlock,
  FeatureCardsBlock,
  HighlightBoxBlock,
  LinkGroupBlock,
  RichTextBlock,
  TwoColumnContentBlock,

  /* legal blocks */
  LegalPublisherInformationBlock,
  LegalAttributionsBlock,

  /* resume related blocks */
  ResumeAboutMeBlock,
  ResumeContactBlock,
  ResumeCustomersBlock,
  ResumeDownloadsBlock,
  ResumeExperienceBlock,
  ResumeProjectsBlock,
  ResumeFeatureCardsBlock,

  /* blog related blocks */
  TrendingBlogPostsBlock,
  PostNavigationBlock,

  /* article sidebar blocks */
  SidebarLinksBlock,
  SidebarNavMenuBlock,
]

/**
 * Every block, registered once at config level so both page layouts and
 * Lexical's BlocksFeature can reference them by slug.
 */
// SAFETY: RegisteredBlockSlug is generated from exactly these blocks
export const BLOCK_SLUGS = BLOCKS.map((block) => block.slug) as RegisteredBlockSlug[]

export * from './slugs'
