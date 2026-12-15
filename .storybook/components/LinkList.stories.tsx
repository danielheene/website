import { expect } from 'storybook/test'

import { LinkList } from '@/components/ArticleSidebar/LinkList'
import type { LinkGroupData } from '@/types/payload'

import preview from '../preview'

const SERIES = 'https://example.com/blog/post'

const customLink = (id: string, text: string, url: string, newTab = false) => ({
  id,
  link: { linkType: 'custom' as const, text, url, newTab },
})

const SERIES_LINKS: LinkGroupData = [
  customLink('part-1', 'Part 1: Modelling the content', `${SERIES}/modelling-the-content`),
  customLink('part-2', 'Part 2: Caching every route', `${SERIES}/caching-every-route`),
  customLink('part-3', 'Part 3: Shipping it', `${SERIES}/shipping-it`),
]

const meta = preview.meta({
  component: LinkList,
  args: {
    links: [
      customLink('repo', 'Source on GitHub', 'https://github.com', true),
      customLink('docs', 'Payload documentation', 'https://payloadcms.com/docs', true),
    ],
  },
})

/** A document's own links, none of them the current page. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Source on GitHub' })).toBeVisible()
    await expect(canvas.queryByRole('link', { current: 'page' })).toBeNull()
  },
})

/** A series menu shown on part 2: its own entry is marked as the current page. */
export const CurrentPage = meta.story({
  name: 'Current page',
  args: {
    links: SERIES_LINKS,
    currentHref: `${SERIES}/caching-every-route`,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveTextContent(
      'Part 2: Caching every route',
    )
  },
})
