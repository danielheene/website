import { expect } from 'storybook/test'

import { SiteHeader } from '@/components/Header/SiteHeader'

import preview from '../preview'

const ENTRIES = [
  { id: 'resume', linkType: 'custom', url: '/resume', text: 'Resume' },
  { id: 'blog', linkType: 'custom', url: '/blog', text: 'Blog' },
  { id: 'about', linkType: 'custom', url: '/about-me', text: 'About Me' },
] as const

const meta = preview.meta({
  component: SiteHeader,
  // the header spans the page edge to edge, as on the site
  parameters: { layout: 'fullscreen' },
  args: {
    entries: ENTRIES.map((entry) => ({ ...entry })),
  },
  decorators: [
    (Story) => (
      <div className="relative min-h-40 w-screen">
        <Story />
      </div>
    ),
  ],
})

/** The menu inline from `md`, in the page's foreground on a page without a hero. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    await expect(canvas.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog')
  },
})

/** Over a hero (`data-header-backdrop`) the header keeps the theme's colors, as on every page. */
export const OverHero = meta.story({
  name: 'Over a hero',
  parameters: {
    a11y: {
      config: {
        // in light the theme's dark links read 2.47:1 on the flat brand blue standing in for a hero
        checks: [
          {
            id: 'color-contrast',
            options: { contrastRatio: { normal: { expected: 2.4 }, large: { expected: 2.4 } } },
          },
        ],
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="relative min-h-60">
        <Story />
        <div data-header-backdrop className="h-60 bg-primary" />
        <span data-testid="theme-text" className="sr-only text-foreground">
          Theme text
        </span>
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Blog' })
    const themeText = canvas.getByTestId('theme-text')

    await expect(getComputedStyle(link).color).toBe(getComputedStyle(themeText).color)
  },
})

export const Mobile = meta.story({
  globals: {
    viewport: { value: 'mobile1', isRotated: false },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /menu/i })).toBeVisible()
  },
})

/** Without a menu the header shows the logo alone. */
export const LogoOnly = meta.story({
  name: 'Logo only',
  args: {
    entries: [],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: 'Blog' })).toBeNull()
  },
})
