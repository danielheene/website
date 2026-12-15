import { expect } from 'storybook/test'

import { PostMeta } from '@/components/PostMeta'

import preview from '../preview'

const meta = preview.meta({
  component: PostMeta,
  args: {
    createdAt: '2026-10-09T10:23:00.000Z',
    readingTime: 7,
  },
})

/** The line above a post's text: date and reading time. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('October 9, 2026')).toHaveAttribute(
      'datetime',
      '2026-10-09T10:23:00.000Z',
    )
    await expect(canvas.getByText('7 min read')).toBeVisible()
  },
})

/** A post whose reading time isn't calculated yet shows the date alone. */
export const WithoutReadingTime = meta.story({
  name: 'Without reading time',
  args: { readingTime: null },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/min read/)).toBeNull()
  },
})
