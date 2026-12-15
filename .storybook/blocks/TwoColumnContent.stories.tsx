import { expect } from 'storybook/test'

import { Columns } from '@/blocks/TwoColumnContentBlock/Renderer/Columns'

import preview from '../preview'
import { richText } from './fixtures'

const meta = preview.meta({
  component: Columns,
  parameters: {
    layout: 'padded',
  },
  args: {
    contentLeft: richText(
      'The left column. Each side is a rich text of its own, with the markdown editor: no blocks, so nothing in it needs highlighting ahead of time.',
    ),
    contentRight: richText(
      'The right column, shorter.',
      'On phones the columns stack; the mobile order decides which comes first.',
    ),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-4xl">
        <Story />
      </div>
    ),
  ],
})

/** Both columns aligned to the top. */
export const AlignedStart = meta.story({
  name: 'Aligned to the top',
  args: { verticalAlignment: 'start' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/The left column/)).toBeVisible()
    await expect(canvas.getByText(/The right column/)).toBeVisible()
  },
})

/** The shorter column centred beside the longer one. */
export const AlignedCenter = meta.story({
  name: 'Centred',
  args: { verticalAlignment: 'center' },
})

/** Reversed on phones: the right column comes first when they stack. */
export const ReversedOnMobile = meta.story({
  name: 'Reversed on mobile',
  args: { orderMobile: 'reversed' },
  globals: { viewport: { value: 'mobile1' } },
})
