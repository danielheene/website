import { useState } from 'react'

import { expect, fn } from 'storybook/test'

import {
  type ContactFormValues,
  EMPTY_CONTACT_FORM_VALUES,
} from '@/blocks/ResumeContactBlock/Renderer/contactFormSession'
import { ContactFormView } from '@/blocks/ResumeContactBlock/Renderer/ContactFormView'

import preview from '../preview'

const FILLED: ContactFormValues = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hi Daniel, I would like to talk about a frontend role on our team.',
}

const meta = preview.meta({
  component: ContactFormView,
  args: {
    values: EMPTY_CONTACT_FORM_VALUES,
    onValueChange: fn(),
    onSubmit: fn((event) => event.preventDefault()),
    onReset: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
})

/** Typing updates the fields through `onValueChange`, as the container does. */
export const Empty = meta.story({
  render: (args) => {
    const [values, setValues] = useState(args.values)

    return (
      <ContactFormView
        {...args}
        values={values}
        onValueChange={(field, value) => {
          args.onValueChange(field, value)
          setValues((current) => ({ ...current, [field]: value }))
        }}
      />
    )
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.type(canvas.getByLabelText('Name*'), 'Ada')

    await expect(canvas.getByLabelText('Name*')).toHaveValue('Ada')
    await expect(args.onValueChange).toHaveBeenLastCalledWith('name', 'Ada')

    await userEvent.click(canvas.getByRole('button', { name: 'Get in touch' }))

    await expect(args.onSubmit).toHaveBeenCalled()
  },
})

export const Sending = meta.story({
  args: {
    values: FILLED,
    isPending: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Message*')).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Sending…' })).toBeDisabled()
  },
})

/** Sent: the message stays readable but locked; the overlay offers a fresh form. */
export const Sent = meta.story({
  args: {
    values: FILLED,
    isSent: true,
  },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText('Message sent')).toBeVisible()
    await expect(canvas.getByLabelText('Email*')).toHaveValue(FILLED.email)
    await expect(canvas.getByLabelText('Email*')).toBeDisabled()

    await userEvent.click(canvas.getByRole('button', { name: 'Write another message' }))

    await expect(args.onReset).toHaveBeenCalledOnce()
  },
})

export const ValidationErrors = meta.story({
  name: 'Validation errors',
  args: {
    values: { ...FILLED, email: 'ada@', message: '' },
    fieldErrors: {
      email: 'Please enter a valid email address.',
      message: 'Please enter a message.',
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Email*')).toHaveAttribute('aria-invalid', 'true')
    await expect(canvas.getByText('Please enter a message.')).toBeVisible()
  },
})

export const ServerError = meta.story({
  name: 'Server error',
  args: {
    values: FILLED,
    errorMessage: 'Something went wrong. Please try again later.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Something went wrong')
    await expect(canvas.getByLabelText('Name*')).toBeEnabled()
  },
})
