import { expect } from 'storybook/test'

import { SHADER_PRESET_MAP } from '@/components/HeroMedia/shaderPresets'
import { PostCard, PostCardSkeleton } from '@/components/PostCard'

import preview from '../preview'

const [preset] = Object.values(SHADER_PRESET_MAP)

const meta = preview.meta({
  component: PostCard,
  args: {
    href: '/blog/post/streaming-and-suspense-in-production',
    title: 'Streaming and Suspense in production',
    date: '2026-10-09T10:23:00.000Z',
    excerpt: 'What changed when the listing moved behind a Suspense boundary, and what it cost.',
    media: {
      kind: 'static',
      src: preset.thumbnail,
    },
  },
  decorators: [
    (Story) => (
      <div className="grid max-w-3xl gap-4 md:grid-cols-2">
        <Story />
      </div>
    ),
  ],
})

/** The blog listing's card: date and title on brand gradients over the picture. */
export const Overlay = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /Streaming and Suspense in production/ }),
    ).toHaveAttribute('href', '/blog/post/streaming-and-suspense-in-production')
    await expect(canvas.getByText('October 9, 2026')).toBeVisible()
  },
})

export const OverlayWithoutMedia = meta.story({
  name: 'Overlay without media',
  args: {
    media: undefined,
    excerpt: undefined,
  },
})

/** The blocks' card: the picture on top, the title on the card surface. */
export const Compact = meta.story({
  args: {
    variant: 'compact',
    headingLevel: 'h3',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Streaming and Suspense in production',
    )
  },
})

export const Loading = meta.story({
  render: () => (
    <>
      <PostCardSkeleton />
      <PostCardSkeleton variant="compact" />
    </>
  ),
})
