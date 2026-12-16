import { useState } from 'react'

import { expect, fn, userEvent } from 'storybook/test'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPagination,
  CardTitle,
} from '@/components/AdminPanel/Card'

import preview from '../preview'

const PAGES = [
  ['/blog', '/resume', '/', '/blog/post/caching-every-route'],
  ['/uses', '/legal-notice', '/blog/self-hosting', '/resume/validate'],
]

/**
 * The card of the admin dashboard widgets (Umami stats, jobs queue): a header with title and
 * pagination, and content of a fixed height so the widgets line up.
 */
const meta = preview.meta({
  component: Card,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
})

/** Title, description and a short list. */
export const Default = meta.story({
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Top pages</CardTitle>
      </CardHeader>
      <CardContent className="h-auto gap-2">
        <CardDescription>Views in the last 7 days.</CardDescription>
        <ul className="flex flex-col gap-1 font-mono text-sm">
          {PAGES[0].map((path) => (
            <li key={path}>{path}</li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="border-t text-xs text-muted-foreground">Umami</CardFooter>
    </Card>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Top pages')).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
  },
})

const PaginatedCard = ({ onPageChange }: { onPageChange: (page: number) => void }) => {
  const [page, setPage] = useState(0)

  const go = (next: number) => {
    setPage(next)
    onPageChange(next)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top pages</CardTitle>
        <CardPagination
          hasPrevPage={page > 0}
          hasNextPage={page < PAGES.length - 1}
          setPrevPage={() => go(page - 1)}
          setNextPage={() => go(page + 1)}
        />
      </CardHeader>
      <CardContent className="h-auto">
        <ul className="flex flex-col gap-1 font-mono text-sm">
          {PAGES[page].map((path) => (
            <li key={path}>{path}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

/** With more than one page the header gets previous and next buttons. */
const onPageChange = fn()

export const Paginated = meta.story({
  beforeEach: () => {
    onPageChange.mockClear()
  },
  render: () => <PaginatedCard onPageChange={onPageChange} />,
  play: async ({ canvas }) => {
    const previous = canvas.getByRole('button', { name: 'Previous page' })
    const next = canvas.getByRole('button', { name: 'Next page' })

    await expect(previous).toBeDisabled()
    await userEvent.click(next)
    await expect(onPageChange).toHaveBeenCalledWith(1)
    await expect(canvas.getByText('/uses')).toBeVisible()
    await expect(next).toBeDisabled()
  },
})
