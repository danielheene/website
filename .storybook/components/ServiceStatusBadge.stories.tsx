import { expect } from 'storybook/test'

import { ServiceStatusBadge } from '@/components/ServiceStatus/ServiceStatusBadge'
import { OverallStatusCode } from '@/lib/uptime-kuma'

import preview from '../preview'

const meta = preview.meta({
  component: ServiceStatusBadge,
  args: {
    href: 'https://status.example.com',
    status: {
      code: OverallStatusCode.AllUp,
      message: 'All Systems Operational',
    },
  },
})

export const AllUp = meta.story({
  name: 'All up',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'All Systems Operational' })).toHaveAttribute(
      'href',
      'https://status.example.com',
    )
  },
})

export const PartialDown = meta.story({
  name: 'Partial outage',
  args: {
    status: { code: OverallStatusCode.PartialDown, message: 'Partial Outage' },
  },
})

export const AllDown = meta.story({
  name: 'Major outage',
  args: {
    status: { code: OverallStatusCode.AllDown, message: 'Major Outage' },
  },
})

export const Maintenance = meta.story({
  args: {
    status: { code: OverallStatusCode.Maintenance, message: 'Under Maintenance' },
  },
})

/** Nothing monitored: no pulsing dot. */
export const NoServices = meta.story({
  name: 'No services',
  args: {
    status: { code: OverallStatusCode.NoServices, message: 'No Services' },
  },
})
