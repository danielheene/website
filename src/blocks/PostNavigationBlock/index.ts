import type { Block, Validate } from 'payload'

import { BlockGroup, BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'
import type { PostNavigationBlock as PostNavigationBlockData } from '@/types/payload'

export const POST_NAVIGATION_DIRECTIONS = ['previous', 'next'] as const

export type PostNavigationDirection = (typeof POST_NAVIGATION_DIRECTIONS)[number]

const LABELS: Record<PostNavigationDirection, string> = {
  previous: 'Previous Article',
  next: 'Next Article',
}

// one of the two articles is required, the other one optional
const requireOneArticle: Validate<unknown, PostNavigationBlockData> = (value, { blockData }) =>
  !!value || !!blockData?.previous?.post || !!blockData?.next?.post
    ? true
    : 'Choose a previous or a next article.'

const directionGroup = (direction: PostNavigationDirection) => ({
  type: 'group' as const,
  name: direction,
  label: LABELS[direction],
  admin: {
    hideGutter: true,
  },
  fields: [
    {
      type: 'row' as const,
      fields: [
        {
          type: 'relationship' as const,
          name: 'post',
          label: 'Article',
          relationTo: CollectionSlug.BlogPosts,
          validate: requireOneArticle,
          admin: {
            width: '50%',
          },
        },
        {
          type: 'text' as const,
          name: 'title',
          label: 'Title',
          admin: {
            width: '50%',
            description: "Shown below the call to action. Leave empty to use the article's title.",
          },
        },
      ],
    },
  ],
})

/** Links to the previous and/or next article of a series, each over that article's hero. */
export const PostNavigationBlock: Block = {
  slug: BlockSlug.PostNavigation,
  interfaceName: BlockSlug.PostNavigation,
  labels: {
    singular: 'Previous / Next Article',
    plural: 'Previous / Next Articles',
  },
  admin: {
    group: BlockGroup.Blog,
    disableBlockName: true,
  },
  fields: POST_NAVIGATION_DIRECTIONS.map(directionGroup),
}
