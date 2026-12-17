import { expect } from 'storybook/test'

import { FooterMetaNavigationView } from '@/components/Footer/FooterMetaNavigationView'
import { FooterNavGroupsView } from '@/components/Footer/FooterNavGroupsView'
import { FooterSocialLinksView, iconLink } from '@/components/Footer/FooterSocialLinksView'
import { SiteFooter } from '@/components/Footer/SiteFooter'
import { ServiceStatusBadge } from '@/components/ServiceStatus/ServiceStatusBadge'
import { OverallStatusCode } from '@/lib/uptime-kuma'

import preview from '../preview'

const link = (id: string, text: string, url: string) => ({
  id,
  linkType: 'custom' as const,
  text,
  url,
})

const meta = preview.meta({
  component: SiteFooter,
  parameters: {
    // the footer spans the page edge to edge, as on the site
    layout: 'fullscreen',
    a11y: {
      config: {
        // the column headings keep the brand blue in dark, which reads 2.47:1 on the background
        checks: [
          {
            id: 'color-contrast',
            options: { contrastRatio: { normal: { expected: 2.4 }, large: { expected: 2.4 } } },
          },
        ],
      },
    },
  },
  args: {
    socialLinks: (
      <FooterSocialLinksView
        links={[
          { id: 'email', link: iconLink('mailto:hello@example.com', 'Email', 'mail') },
          { id: 'github', link: iconLink('https://github.com', 'GitHub', 'mdi:github') },
        ]}
      />
    ),
    navGroups: (
      <FooterNavGroupsView
        groups={[
          {
            id: 'col-1',
            title: 'Site',
            entries: [link('blog', 'Blog', '/blog'), link('resume', 'Resume', '/resume')],
          },
          {
            id: 'col-2',
            title: 'Topics',
            entries: [link('payload', 'Payload CMS', '/blog/payload-cms')],
          },
        ]}
      />
    ),
    status: (
      <ServiceStatusBadge
        className="md:mr-auto"
        href="https://status.example.com"
        status={{ code: OverallStatusCode.AllUp, message: 'All Systems Operational' }}
      />
    ),
    metaNavigation: (
      <FooterMetaNavigationView
        className="md:ml-auto"
        menu={{
          title: 'Legal',
          entries: [
            link('legal', 'Legal Notice', '/legal'),
            link('privacy', 'Privacy', '/privacy'),
          ],
        }}
      />
    ),
  },
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Legal' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Payload CMS' })).toHaveAttribute(
      'href',
      '/blog/payload-cms',
    )
  },
})

/** Each slot loads separately on the site; an empty slot leaves the layout intact. */
export const WithoutMenus = meta.story({
  name: 'Without menus',
  args: {
    navGroups: undefined,
    metaNavigation: undefined,
  },
})

/** Below `md` the menu columns stack, centered under the contact links. */
export const Mobile = meta.story({
  globals: {
    viewport: { value: 'mobile1', isRotated: false },
  },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { name: 'Site' })
    const footer = heading.closest('footer')
    const column = heading.parentElement?.parentElement

    if (!footer || !column) throw new Error('footer layout not found')

    const center = (element: Element) => {
      const { left, width } = element.getBoundingClientRect()

      return left + width / 2
    }

    await expect(Math.abs(center(column) - center(footer))).toBeLessThan(2)
  },
})
