import { expect } from 'storybook/test'

import { Pagination } from '@/components/Pagination'

import preview from '../preview'

const meta = preview.meta({
  component: Pagination,
  args: {
    page: 1,
    totalPages: 4,
    pageHref: (page: number) => `/blog?page=${page}`,
  },
})

/** No previous link on the first page. */
export const FirstPage = meta.story({
  name: 'First page',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '1' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.queryByRole('link', { name: 'Previous page' })).toBeNull()
    await expect(canvas.getByRole('link', { name: 'Next page' })).toHaveAttribute(
      'href',
      '/blog?page=2',
    )
  },
})

export const MiddlePage = meta.story({
  name: 'Middle page',
  args: {
    page: 3,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Previous page' })).toHaveAttribute(
      'href',
      '/blog?page=2',
    )
    await expect(canvas.getByRole('link', { name: '3' })).toHaveAttribute('aria-current', 'page')
  },
})

/** A single page needs no pagination at all. */
export const SinglePage = meta.story({
  name: 'Single page',
  args: {
    totalPages: 1,
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('nav')).toBeNull()
  },
})
