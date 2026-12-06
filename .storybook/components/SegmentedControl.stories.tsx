import { useState } from 'react'

import { expect, fn } from 'storybook/test'

import { SegmentedControl } from '@/components/SegmentedControl'

import preview from '../preview'

const meta = preview.meta({
  component: SegmentedControl,
  args: {
    'aria-label': 'Sort posts',
    value: 'newest',
    items: [
      { value: 'newest', label: 'Newest', href: '/blog?sort=newest' },
      { value: 'oldest', label: 'Oldest', href: '/blog?sort=oldest' },
      { value: 'title', label: 'Title', href: '/blog?sort=title' },
    ],
  },
})

/** Link segments navigate; the selected one carries `aria-current`. */
export const Links = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Sort posts' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Newest' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    await expect(canvas.getByRole('link', { name: 'Oldest' })).not.toHaveAttribute('aria-current')
  },
})

/** Button segments report the choice through `onValueChange`. */
export const Buttons = meta.story({
  args: {
    'aria-label': 'Preview language',
    value: 'en',
    onValueChange: fn(),
    items: [
      { value: 'en', label: 'English' },
      { value: 'de', label: 'Deutsch' },
    ],
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)

    return (
      <SegmentedControl
        {...args}
        value={value}
        onValueChange={(next) => {
          args.onValueChange?.(next)
          setValue(next)
        }}
      />
    )
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Deutsch' }))

    await expect(args.onValueChange).toHaveBeenCalledWith('de')
    await expect(canvas.getByRole('button', { name: 'Deutsch' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  },
})

/** On the brand backdrop the selected segment uses `inverse`, as `default` would vanish there. */
export const OnBrandBackdrop = meta.story({
  name: 'On brand backdrop',
  args: {
    activeVariant: 'inverse',
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6 text-primary-foreground">
        <Story />
      </div>
    ),
  ],
})
