// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { META_NAVIGATION_SLUG } from '@/collections/NavMenus/constants'

import { FooterMetaNavigationRenderer } from './FooterMetaNavigation'

const fetchNavMenusBySlugPatternMock = vi.fn()
const draftModeMock = vi.fn()

vi.mock('next/headers', () => ({
  draftMode: () => draftModeMock(),
}))

vi.mock('@/lib/fetchers/fetchNavMenusBySlugPattern', () => ({
  fetchNavMenusBySlugPattern: (args: unknown) => fetchNavMenusBySlugPatternMock(args),
}))

describe('FooterMetaNavigation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    draftModeMock.mockResolvedValue({ isEnabled: false })
  })

  it('renders the entries of the footer meta menu', async () => {
    fetchNavMenusBySlugPatternMock.mockResolvedValue([
      {
        id: 'menu',
        slug: META_NAVIGATION_SLUG,
        title: 'Meta Navigation',
        entries: [
          { id: '1', linkType: 'custom', url: 'https://example.com/imprint', text: 'Imprint' },
          { id: '2', linkType: 'custom', url: '/llms.txt', text: 'llms.txt' },
        ],
      },
    ])

    render(await FooterMetaNavigationRenderer({}))

    expect(fetchNavMenusBySlugPatternMock).toHaveBeenCalledWith({
      slugPattern: META_NAVIGATION_SLUG,
      draft: false,
    })
    expect(screen.getByRole('navigation', { name: 'Meta Navigation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Imprint' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'llms.txt' })).toHaveAttribute('href', '/llms.txt')
  })

  it('loads the draft menu in draft mode', async () => {
    draftModeMock.mockResolvedValue({ isEnabled: true })
    fetchNavMenusBySlugPatternMock.mockResolvedValue([])

    await FooterMetaNavigationRenderer({})

    expect(fetchNavMenusBySlugPatternMock).toHaveBeenCalledWith({
      slugPattern: META_NAVIGATION_SLUG,
      draft: true,
    })
  })

  it('renders nothing when the menu is missing or empty', async () => {
    fetchNavMenusBySlugPatternMock.mockResolvedValue(null)
    expect(await FooterMetaNavigationRenderer({})).toBeNull()

    fetchNavMenusBySlugPatternMock.mockResolvedValue([{ id: 'menu', title: 'Meta', entries: [] }])
    expect(await FooterMetaNavigationRenderer({})).toBeNull()
  })
})
