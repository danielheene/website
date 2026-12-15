import { chunk } from 'lodash-es'
import { expect } from 'storybook/test'

import { FEATURE_CARD_COLORS } from '@/blocks/FeatureCardsBlock/constants'
import { FeatureCardsBlockRenderer } from '@/blocks/FeatureCardsBlock/Renderer'

import preview from '../preview'
import { mediaImage, SAMPLE_IMAGES } from './fixtures'

const link = (text: string, url: string) => ({
  linkType: 'custom' as const,
  newTab: false,
  text,
  url,
})

const meta = preview.meta({
  component: FeatureCardsBlockRenderer,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    heading: 'What this site does',
    cards: [
      {
        id: 'resume',
        size: 'twoThirds',
        color: 'primary',
        title: 'A résumé engine',
        text: 'One set of records renders the site, both PDF languages and the structured data.',
        image: mediaImage('desk', SAMPLE_IMAGES.deskSetup, 'A desk with a laptop'),
        link: link('Read how', '/blog/post/a-resume-engine'),
      },
      {
        id: 'validator',
        size: 'third',
        color: 'emerald',
        title: 'PDF checksums',
        text: 'Check a résumé you received against every version ever generated.',
        link: link('Validate a PDF', '/resume/validate'),
      },
      {
        id: 'blog',
        size: 'half',
        color: 'violet',
        title: 'A blog',
        text: 'Notes on building and running this site.',
        link: link('Read the blog', '/blog'),
      },
      {
        id: 'self-hosted',
        size: 'half',
        color: 'gray',
        title: 'Self-hosted',
        text: 'Every host a visitor contacts runs on my servers in Germany.',
        image: mediaImage('code', SAMPLE_IMAGES.codeScreen, 'Code on a screen'),
        link: link('See the stack', '/blog/post/the-stack'),
      },
    ],
  },
})

/** A page section: the bento grid in its own container, two- and one-third cards side by side. */
export const Section = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'What this site does' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: /A résumé engine/ })).toHaveAttribute(
      'href',
      '/blog/post/a-resume-engine',
    )
  },
})

/** Inside rich text the grid drops its container: the article column sets the width. */
export const InRichText = meta.story({
  name: 'In rich text',
  args: {
    heading: undefined,
    contained: false,
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-4xl p-8">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading', { level: 2 })).toBeNull()
  },
})

/** Every color, six thirds per grid as the Kitchen Sink post shows them. */
export const Colors = meta.story({
  args: {
    heading: 'Colors',
  },
  render: (args) => (
    <div className="flex flex-col">
      {chunk(FEATURE_CARD_COLORS, 6).map((colors) => (
        <FeatureCardsBlockRenderer
          key={colors[0]}
          {...args}
          heading={colors[0] === 'primary' ? args.heading : undefined}
          cards={colors.map((color) => ({
            id: color,
            size: 'third' as const,
            color,
            title: color,
            link: link('Open', `#${color}`),
          }))}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(FEATURE_CARD_COLORS.length)
  },
})

/** Without cards the block renders nothing, not an empty section. */
export const Empty = meta.story({
  args: {
    cards: [],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('section')).toBeNull()
  },
})
