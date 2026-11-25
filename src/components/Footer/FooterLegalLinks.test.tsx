// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { FooterLegalLinksRenderer } from './FooterLegalLinks'

const fetchNavMenusBySlugPatternMock = vi.fn()

vi.mock('@/lib/fetchers/fetchNavMenusBySlugPattern', () => ({
  fetchNavMenusBySlugPattern: (args: unknown) => fetchNavMenusBySlugPatternMock(args),
}))

describe('FooterLegalLinks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the entries of the footer meta menu', async () => {
    fetchNavMenusBySlugPatternMock.mockResolvedValue([
      {
        id: 'menu',
        slug: 'footer-meta-nav',
        title: 'Meta Navigation',
        entries: [
          { id: '1', linkType: 'custom', url: 'https://example.com/imprint', text: 'Imprint' },
          { id: '2', linkType: 'custom', url: '/llms.txt', text: 'llms.txt' },
        ],
      },
    ])

    render(await FooterLegalLinksRenderer({}))

    expect(fetchNavMenusBySlugPatternMock).toHaveBeenCalledWith({ slugPattern: 'footer-meta-nav' })
    expect(screen.getByRole('navigation', { name: 'Meta Navigation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Imprint' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'llms.txt' })).toHaveAttribute('href', '/llms.txt')
  })

  it('renders nothing when the menu is missing or empty', async () => {
    fetchNavMenusBySlugPatternMock.mockResolvedValue(null)
    expect(await FooterLegalLinksRenderer({})).toBeNull()

    fetchNavMenusBySlugPatternMock.mockResolvedValue([{ id: 'menu', title: 'Meta', entries: [] }])
    expect(await FooterLegalLinksRenderer({})).toBeNull()
  })
})
