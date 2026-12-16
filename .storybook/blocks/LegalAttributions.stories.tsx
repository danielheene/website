import { expect } from 'storybook/test'

import { LegalAttributions } from '@/components/LegalAttributions'

import preview from '../preview'

const meta = preview.meta({
  component: LegalAttributions,
  args: {
    credits: [
      {
        id: 'image-1',
        collection: 'images',
        filename: 'harbour-at-dusk.webp',
        thumbnailUrl: '/og-background-fallback.webp',
        attribution: {
          author: { name: 'Jane Doe', url: 'https://unsplash.com/@janedoe' },
          studio: { name: 'Unsplash', url: 'https://unsplash.com' },
          license: {
            value: 'unsplash',
            label: 'Unsplash License',
            url: 'https://unsplash.com/license',
          },
        },
        usages: [
          {
            collection: 'posts',
            collectionLabel: 'Blog Post',
            title: 'Shipping a CMS on a budget',
            href: '/blog/post/shipping-a-cms-on-a-budget',
          },
          { collection: 'pages', collectionLabel: 'Page', title: 'About', href: '/about' },
          { collection: 'pages', collectionLabel: 'Page', title: 'Blog', href: '/blog' },
          { collection: 'pages', collectionLabel: 'Page', title: 'Resume', href: '/resume' },
        ],
      },
      {
        id: 'audio-1',
        collection: 'audios',
        filename: 'intro-jingle.mp3',
        thumbnailUrl: null,
        attribution: {
          author: { name: 'Max Mustermann' },
          studio: { name: 'Freesound', url: 'https://freesound.org' },
        },
        usages: [
          { collection: 'resume-documents', collectionLabel: 'Resume', title: null, href: null },
        ],
      },
    ],
  },
})

/** An image credited on two linked documents, and an audio file without a thumbnail used on a document with no URL of its own. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await expect(canvas.getByRole('img', { name: 'harbour-at-dusk.webp' })).toBeVisible()
    await expect(
      canvas.getByRole('link', { name: 'Shipping a CMS on a budget (Blog Post)' }),
    ).toHaveAttribute('href', '/blog/post/shipping-a-cms-on-a-budget')
    await expect(canvas.getByText('Resume')).toBeVisible()
    await expect(canvas.queryByRole('link', { name: 'Resume' })).toBeNull()
  },
})

/** A credit without usages shows no "Used on" line. */
export const WithoutUsages = meta.story({
  name: 'Without usages',
  args: {
    credits: [
      {
        id: 'image-2',
        collection: 'images',
        filename: 'mountain-ridge.webp',
        thumbnailUrl: '/not-found-fallback.webp',
        attribution: { author: { name: 'Jane Doe' } },
        usages: [],
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Jane Doe')).toBeVisible()
    await expect(canvas.queryByText('Used on:')).toBeNull()
  },
})

export const Empty = meta.story({
  args: { credits: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('listitem')).toBeNull()
  },
})
