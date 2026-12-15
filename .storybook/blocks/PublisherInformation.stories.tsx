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
    vatID: 'DE 123456789',
    duns: '12-34-56789',
    taxID: '123/3456/6789',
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
    // label and value are two cells of one row
    await expect(canvas.getByText('VAT ID:').parentElement).toHaveTextContent('VAT ID:DE 123456789')
    await expect(canvas.getByText('D-U-N-S:').parentElement).toHaveTextContent(
      'D-U-N-S:12-345-6789',
    )
    await expect(canvas.getByText('Tax ID:').parentElement).toHaveTextContent(
      'Tax ID:123/3456/6789',
    )
  },
})

/**
 * Without address, phone number, VAT ID, tax ID and D-U-N-S, only the name and the email link
 * remain.
 */
export const Minimal = meta.story({
  args: {
    address: undefined,
    phoneNumber: undefined,
    vatID: undefined,
    taxID: undefined,
    duns: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(1)
    await expect(canvas.queryByText(/^VAT ID:/)).toBeNull()
    await expect(canvas.queryByText(/^Tax ID:/)).toBeNull()
    await expect(canvas.queryByText(/^D-U-N-S:/)).toBeNull()
    await expect(canvas.queryByText('Berlin', { exact: false })).toBeNull()
  },
})
