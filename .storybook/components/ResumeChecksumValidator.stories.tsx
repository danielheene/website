import { expect, fn, userEvent, waitFor } from 'storybook/test'

import { ResumeChecksumValidatorClient } from '@/components/ResumeChecksumValidator/ResumeChecksumValidator.client'

import preview from '../preview'

const DOCUMENT = {
  id: 'resume-2026-11',
  title: 'Resume, November 2026',
  slug: 'resume-2026-11',
  createdAt: '2026-11-02T09:30:00.000Z',
}

const PDF = new File(['%PDF-1.7 sample'], 'resume-2026-11.pdf', { type: 'application/pdf' })

/**
 * Checks a résumé PDF against the checksums of every generated version. The SHA-256 is computed
 * in the browser; `searchChecksum` (a server action on the site) is a mock here.
 */
const meta = preview.meta({
  component: ResumeChecksumValidatorClient,
  parameters: {
    layout: 'padded',
  },
  args: {
    searchChecksum: fn(async () => null),
  },
  decorators: [
    (Story) => (
      <div className="container py-12">
        <Story />
      </div>
    ),
  ],
})

/** Before a file is chosen: the drop zone beside the explanation. */
export const Idle = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Drop a resume PDF here')).toBeVisible()
  },
})

/** Below `md` the drop zone is a compact button that opens the file picker. */
export const Mobile = meta.story({
  globals: {
    viewport: { value: 'mobile1', isRotated: false },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Choose a resume PDF')).toBeVisible()
    await expect(canvas.getByText('Drop a resume PDF here')).not.toBeVisible()
  },
})

/** A PDF that matches the latest version. */
export const Valid = meta.story({
  args: {
    searchChecksum: fn(async () => ({ doc: DOCUMENT, newerVersions: 0 })),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvasElement.querySelector('input[type="file"]')

    if (!(input instanceof HTMLInputElement)) throw new TypeError('The file input is missing')

    await userEvent.upload(input, PDF)

    await waitFor(() => expect(args.searchChecksum).toHaveBeenCalledOnce())
    await expect(
      await canvas.findByText(/is valid and it's the latest available version/),
    ).toBeVisible()
  },
})

/** A PDF that matches, with newer versions generated since. */
export const Outdated = meta.story({
  args: {
    searchChecksum: fn(async () => ({ doc: DOCUMENT, newerVersions: 2 })),
  },
  play: async ({ canvas, canvasElement }) => {
    const input = canvasElement.querySelector('input[type="file"]')

    if (!(input instanceof HTMLInputElement)) throw new TypeError('The file input is missing')

    await userEvent.upload(input, PDF)

    await expect(await canvas.findByRole('link', { name: 'Get the latest version' })).toBeVisible()
  },
})

/** A PDF this site never generated. */
export const Unknown = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const input = canvasElement.querySelector('input[type="file"]')

    if (!(input instanceof HTMLInputElement)) throw new TypeError('The file input is missing')

    await userEvent.upload(input, PDF)

    await expect(await canvas.findByText(/does not match any resume/)).toBeVisible()
  },
})
