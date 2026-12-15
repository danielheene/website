import { expect } from 'storybook/test'

import { ArticleSidebar, TableOfContents } from '@/components/ArticleSidebar'
import { LinkList } from '@/components/ArticleSidebar/LinkList'
import { PostAudio } from '@/components/PostAudio'
import type { ExtractedHeading } from '@/lib/extractHeadings'

import preview from '../preview'

// a short silent WAV, so the player has a real source without a network request
const silentWav = (() => {
  const sampleRate = 8000
  const samples = sampleRate * 2
  const buffer = new ArrayBuffer(44 + samples)
  const view = new DataView(buffer)

  const text = (offset: number, value: string) =>
    value.split('').forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))

  text(0, 'RIFF')
  view.setUint32(4, 36 + samples, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  text(36, 'data')
  view.setUint32(40, samples, true)
  new Uint8Array(buffer, 44).fill(128)

  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }))
})()

const HEADINGS: ExtractedHeading[] = [
  { id: 'getting-the-model-right', title: 'Getting the model right', level: 2, kind: 'heading' },
  { id: 'common-pitfalls', title: 'Common pitfalls', level: 2, kind: 'heading' },
  { id: 'edge-cases', title: 'Edge cases', level: 3, kind: 'heading' },
  { id: 'where-it-breaks-down', title: 'Where it breaks down', level: 2, kind: 'heading' },
]

const meta = preview.meta({
  component: ArticleSidebar,
  args: {
    sections: [
      {
        title: 'Listen',
        children: (
          <PostAudio
            src={silentWav}
            peaks={Array.from(
              { length: 64 },
              (_, index) => 0.3 + 0.6 * Math.abs(Math.sin(index / 4)),
            )}
          />
        ),
      },
      {
        title: 'On This Page',
        children: <TableOfContents headings={HEADINGS} />,
      },
    ],
  },
})

/** Beside the content from `lg`: resize the canvas below 1024px to see it move above the article. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('On This Page')).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Common pitfalls' })).toBeVisible()
  },
})

export const TabletLayout = meta.story({
  name: 'Tablet layout',
  globals: {
    viewport: { value: 'tablet', isRotated: false },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Listen')).toBeVisible()
  },
})

const SERIES = 'https://example.com/blog/post'

const customLink = (id: string, text: string, url: string, newTab = false) => ({
  id,
  link: { linkType: 'custom' as const, text, url, newTab },
})

/**
 * The `sidebar` blocks below the table of contents: the post's own links and a shared series
 * menu, which marks the post being read with the table of contents' left border.
 */
export const WithSidebarBlocks = meta.story({
  name: 'With sidebar blocks',
  args: {
    sections: [
      {
        title: 'On This Page',
        children: <TableOfContents headings={HEADINGS} />,
      },
      {
        title: 'Building This Site',
        children: (
          <nav aria-label="Building This Site">
            <LinkList
              currentHref={`${SERIES}/caching-every-route`}
              links={[
                customLink(
                  'part-1',
                  'Part 1: Modelling the content',
                  `${SERIES}/modelling-the-content`,
                ),
                // a relative URL with a trailing slash still matches the absolute current URL
                customLink(
                  'part-2',
                  'Part 2: Caching every route',
                  '/blog/post/caching-every-route/',
                ),
                customLink('part-3', 'Part 3: Shipping it', `${SERIES}/shipping-it`),
              ]}
            />
          </nav>
        ),
      },
      {
        title: 'Links',
        children: (
          <LinkList links={[customLink('repo', 'Source on GitHub', 'https://github.com', true)]} />
        ),
      },
    ],
  },
  play: async ({ canvas }) => {
    const series = canvas.getByRole('navigation', { name: 'Building This Site' })

    await expect(series).toBeVisible()
    const current = canvas.getByRole('link', { current: 'page' })

    await expect(current).toHaveTextContent('Part 2: Caching every route')
    // the marker is the left border, so it has to be drawn
    await expect(getComputedStyle(current).borderLeftStyle).toBe('solid')
    await expect(canvas.getByRole('link', { name: 'Source on GitHub' })).toBeVisible()
  },
})

/** Without sections the sidebar renders nothing, not an empty divider. */
export const Empty = meta.story({
  args: {
    sections: [],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('aside')).toBeNull()
  },
})
