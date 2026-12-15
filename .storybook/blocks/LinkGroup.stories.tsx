import { expect } from 'storybook/test'

import { LinkGroupBlockRenderer } from '@/blocks/LinkGroupBlock/Renderer'

import preview from '../preview'

const entry = (id: string, text: string, url: string, iconBefore?: string) => ({
  id,
  link: { linkType: 'custom' as const, newTab: true, text, url, iconBefore },
})

const meta = preview.meta({
  component: LinkGroupBlockRenderer,
  args: {
    blockType: 'LinkGroupBlock',
    links: [
      entry('github', 'Source on GitHub', 'https://github.com', 'github'),
      entry('payload', 'Payload docs', 'https://payloadcms.com/docs', 'payload'),
      entry('next', 'Next.js docs', 'https://nextjs.org/docs', 'next-js'),
    ],
  },
})

/** A row of links inside rich text, each a `CMSLink` with its optional icons. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(3)
    await expect(canvas.getByRole('link', { name: /Source on GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com',
    )
  },
})
