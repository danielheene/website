import { expect } from 'storybook/test'

import { SHADER_PRESETS } from '@/components/HeroMedia/shaderPresets'
import { PostNavigation } from '@/components/PostNavigation'

import preview from '../preview'

const [first, second] = SHADER_PRESETS

const PREVIOUS = {
  href: '/blog/post/modelling-the-content',
  title: 'Part 1: Modelling the content',
  media: { kind: 'static' as const, src: first.thumbnail },
}

const NEXT = {
  href: '/blog/post/shipping-it',
  title: 'Part 3: Shipping it',
  media: { kind: 'static' as const, src: second.thumbnail },
}

const meta = preview.meta({
  component: PostNavigation,
  args: {
    previous: PREVIOUS,
    next: NEXT,
  },
  decorators: [
    (Story) => (
      <div className="w-[min(56rem,90vw)]">
        <Story />
      </div>
    ),
  ],
})

/** Both articles set: two buttons, half the width each, over the articles' heroes. */
export const Both = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /Read previous article/ })).toHaveAttribute(
      'href',
      PREVIOUS.href,
    )
    await expect(canvas.getByRole('link', { name: /Read next article/ })).toHaveAttribute(
      'href',
      NEXT.href,
    )
  },
})

/** Only the next article: its button keeps its half and stays on the right. */
export const NextOnly = meta.story({
  name: 'Next only',
  args: {
    previous: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: /Read previous article/ })).toBeNull()
    await expect(canvas.getByRole('link', { name: /Part 3: Shipping it/ })).toBeVisible()
  },
})

export const PreviousOnly = meta.story({
  name: 'Previous only',
  args: {
    next: undefined,
  },
})

/** An article without a hero falls back to the brand surface. */
export const WithoutHero = meta.story({
  name: 'Without hero',
  args: {
    previous: { ...PREVIOUS, media: undefined },
    next: { ...NEXT, media: undefined },
  },
})
