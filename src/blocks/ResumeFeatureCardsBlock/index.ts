import type { Block } from 'payload'

import { BlockGroup, BlockSlug } from '@/types/blocks'

export const ResumeFeatureCardsBlock: Block = {
  slug: BlockSlug.ResumeFeatureCards,
  interfaceName: BlockSlug.ResumeFeatureCards,
  labels: {
    singular: 'Resume Feature Cards',
    plural: 'Resume Feature Cards',
  },
  admin: {
    group: BlockGroup.Resume,
    disableBlockName: true,
    images: {
      thumbnail: '/payload/blocks/resume-feature-cards-thumbnail.svg',
      icon: '/payload/blocks/resume-feature-cards-icon.svg',
    },
  },
  fields: [],
}
