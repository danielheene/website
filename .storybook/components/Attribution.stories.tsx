import { expect } from 'storybook/test'

import { Attribution } from '@/components/Attribution'

import preview from '../preview'

const meta = preview.meta({
  component: Attribution,
  args: {
    attribution: {
      author: { name: 'Jane Doe', url: 'https://unsplash.com/@janedoe' },
      studio: { name: 'Unsplash', url: 'https://unsplash.com' },
      license: {
        value: 'unsplash',
        label: 'Unsplash License',
        url: 'https://unsplash.com/license',
      },
    },
  },
})

/** Author, platform and license, each linked. */
export const Full = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Jane Doe' })).toHaveAttribute(
      'href',
      'https://unsplash.com/@janedoe',
    )
    await expect(canvas.getByRole('link', { name: 'Unsplash License' })).toBeVisible()
  },
})

export const AuthorOnly = meta.story({
  name: 'Author only',
  args: {
    attribution: {
      author: { name: 'Jane Doe' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Jane Doe')).toBeVisible()
    await expect(canvas.queryByRole('link')).toBeNull()
  },
})
