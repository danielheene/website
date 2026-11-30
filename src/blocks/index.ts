import type { BlockSlug as RegisteredBlockSlug } from 'payload'

import { BlockSlug } from '@/types/blocks'

import { CodeBlock } from './CodeBlock'
import { FeatureCardsBlock } from './FeatureCardsBlock'
import { HighlightBoxBlock } from './HighlightBoxBlock'
import { LegalAttributionsBlock } from './LegalAttributionsBlock'
import { LegalPublisherInformationBlock } from './LegalPublisherInformationBlock'
import { LinkGroupBlock } from './LinkGroupBlock'
import { ResumeAboutMeBlock } from './ResumeAboutMeBlock'
import { ResumeContactBlock } from './ResumeContactBlock'
import { ResumeCustomersBlock } from './ResumeCustomersBlock'
import { ResumeDownloadsBlock } from './ResumeDownloadsBlock'
import { ResumeExperienceBlock } from './ResumeExperienceBlock'
import { ResumeFeatureCardsBlock } from './ResumeFeatureCardsBlock'
import { ResumeProjectsBlock } from './ResumeProjectsBlock'
import { RichTextBlock } from './RichTextBlock'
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
]

/**
 * Every block, registered once at config level so both page layouts and
 * Lexical's BlocksFeature can reference them by slug.
 */
export const BLOCK_SLUGS = BLOCKS.map((block) => block.slug) as RegisteredBlockSlug[]

/** Blocks that only exist inside a rich-text editor, never as a page section. */
export const LEXICAL_ONLY_BLOCK_SLUGS: RegisteredBlockSlug[] = [BlockSlug.TwoColumnContent]

export const PAGE_BLOCK_SLUGS = BLOCK_SLUGS.filter(
  (slug) => !LEXICAL_ONLY_BLOCK_SLUGS.includes(slug),
)
