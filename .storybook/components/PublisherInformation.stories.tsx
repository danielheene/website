import { expect } from 'storybook/test'

import { PublisherInformation } from '@/components/PublisherInformation'

import preview from '../preview'

const meta = preview.meta({
  component: PublisherInformation,
  args: {
    name: 'Jane Doe',
    address: {
      street: 'Musterstraße',
      number: '12',
      postCode: '10115',
      place: 'Berlin',
      countryName: 'Germany',
    },
    email: 'hello@example.com',
    phoneNumber: {
      value: '+49301234567',
      formatted: '+49 30 1234567',
      uri: 'tel:+49301234567',
    },
    vatID: 'DE123456789',
  },
})

/** Name, address, email and phone links, and the VAT ID. */
export const Full = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Jane Doe')).toBeVisible()
    await expect(canvas.getByRole('link', { name: /hello@example\.com/ })).toHaveAttribute(
      'href',
      'mailto:hello@example.com',
    )
    await expect(canvas.getByRole('link', { name: /\+49 30 1234567/ })).toHaveAttribute(
      'href',
      'tel:+49301234567',
    )
    await expect(canvas.getByText('DE123456789')).toBeVisible()
  },
})

/** Without address, phone number and VAT ID, only the name and the email link remain. */
export const Minimal = meta.story({
  args: { address: undefined, phoneNumber: undefined, vatID: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(1)
    await expect(canvas.queryByText('VAT ID:')).toBeNull()
    await expect(canvas.queryByText('Berlin', { exact: false })).toBeNull()
  },
})
