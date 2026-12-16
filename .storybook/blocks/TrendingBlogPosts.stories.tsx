import { expect } from 'storybook/test'

import { TrendingBlogPostsBlockView } from '@/blocks/TrendingBlogPostsBlock/Renderer/View'

import preview from '../preview'
import { TRENDING_POSTS } from './fixtures'

const meta = preview.meta({
  component: TrendingBlogPostsBlockView,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    heading: 'Trending this week',
    posts: TRENDING_POSTS,
  },
})

/** The most-read posts of the last seven days (from Umami), four compact cards in a row. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Trending this week' })).toBeVisible()
    await expect(canvas.getAllByRole('link')).toHaveLength(TRENDING_POSTS.length)
  },
})

/** Without posts (no views yet, or Umami unreachable) the block renders nothing. */
export const Empty = meta.story({
  args: {
    posts: [],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('section')).toBeNull()
  },
})
