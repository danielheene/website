import type { BlockAnchors } from '@/lib/extractHeadings'
import type { ReducedToBilingualLanguage } from '@/lib/i18n'
import { resolveRelations } from '@/lib/resolveRelation'
import { ResumeAboutMeBlock } from '@/types/payload'

import { ResumeAboutMeBlockClientRenderer } from './Renderer.client'

export const ResumeAboutMeBlockRenderer = async ({
  anchorId,
  title,
  blockType,
  caption,
  portrait,
  // the page arrives reduced to one language, so the bilingual caption is a single rich-text value
}: ReducedToBilingualLanguage<ResumeAboutMeBlock> & BlockAnchors) => {
  const resolvedPortrait = await resolveRelations(portrait)

  return (
    <ResumeAboutMeBlockClientRenderer
      anchorId={anchorId}
      title={title ?? ''}
      caption={caption}
      portrait={resolvedPortrait}
      blockType={blockType}
    />
  )
}
