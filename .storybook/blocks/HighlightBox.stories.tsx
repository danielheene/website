import { expect } from 'storybook/test'

import { HighlightBox } from '@/blocks/HighlightBoxBlock/Renderer/HighlightBox'

import preview from '../preview'
import { HIGHLIGHT_CONTENT, HIGHLIGHT_RICH_CONTENT } from './fixtures'

const meta = preview.meta({
  component: HighlightBox,
  parameters: {
    layout: 'padded',
  },
  args: {
    title: 'Key Takeaways',
    content: HIGHLIGHT_CONTENT,
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-3xl">
        <Story />
      </div>
    ),
  ],
})

/** The callout of the blog drafts: a mono label above a compact list, on a primary tint. */
export const WithTitle = meta.story({
  name: 'With title',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('complementary', { name: 'Key Takeaways' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
})

/** Without a title the box holds its rich text alone, headings and checklists included. */
export const WithoutTitle = meta.story({
  name: 'Without title',
  args: {
    title: undefined,
    content: HIGHLIGHT_RICH_CONTENT,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('Key Takeaways')).toBeNull()
    await expect(canvas.getByRole('heading', { name: 'Inside a highlight box' })).toBeVisible()
  },
})
