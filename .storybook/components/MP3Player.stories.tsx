import { expect, waitFor } from 'storybook/test'

import { MP3Player } from '@/components/MP3Player'

import preview from '../preview'

const SAMPLE_RATE = 8000
const TONE_SECONDS = 12

/** A mono 16-bit WAV of a gliding, pulsing tone, so the stories need no remote audio file. */
const createToneUrl = (seconds: number): string => {
  const samples = SAMPLE_RATE * seconds
  const view = new DataView(new ArrayBuffer(44 + samples * 2))

  const writeText = (offset: number, text: string) =>
    text.split('').forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))

  writeText(0, 'RIFF')
  view.setUint32(4, 36 + samples * 2, true)
  writeText(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeText(36, 'data')
  view.setUint32(40, samples * 2, true)

  for (let index = 0; index < samples; index++) {
    const time = index / SAMPLE_RATE
    const frequency = 220 + 220 * (time / seconds)
    const loudness = 0.5 + 0.5 * Math.sin(2 * Math.PI * 1.5 * time)

    view.setInt16(
      44 + index * 2,
      Math.sin(2 * Math.PI * frequency * time) * loudness * 0.2 * 0x7fff,
      true,
    )
  }

  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }))
}

const toneUrl = createToneUrl(TONE_SECONDS)

// the tone's loudness, 20 slices per second
const tonePeaks = Array.from(
  { length: TONE_SECONDS * 20 },
  (_, index) => 0.5 + 0.5 * Math.sin(2 * Math.PI * 1.5 * (index / 20)),
)

const meta = preview.meta({
  component: MP3Player,
  args: {
    src: toneUrl,
    'aria-label': 'Listen to this post',
  },
  decorators: [
    (Story) => (
      <div className="w-md max-w-full">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const seek = canvas.getByRole('slider', { name: 'Seek' })

    // enabled once the metadata reports a duration
    await waitFor(() => expect(seek).toBeEnabled())
    await expect(canvas.getByText(`-0:${TONE_SECONDS}`)).toBeVisible()

    seek.focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(seek).toHaveAttribute('aria-valuetext', `0:05 of 0:${TONE_SECONDS}`)
    await expect(canvas.getByText('-0:07')).toBeVisible()
  },
})

export const WithPeaks = meta.story({
  args: {
    peaks: tonePeaks,
  },
})

export const PlaybackSpeed = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Playback speed 1.0×' }))
    await expect(canvas.getByRole('button', { name: 'Playback speed 1.25×' })).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: 'Playback speed 1.25×' }))
    await expect(canvas.getByRole('button', { name: 'Playback speed 1.5×' })).toBeVisible()
  },
})

// the post sidebar's width at `lg`
export const Narrow = meta.story({
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
})

export const Unavailable = meta.story({
  args: {
    src: 'data:audio/mpeg;base64,AAAA',
  },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Audio unavailable' })).toBeDisabled(),
    )
    await expect(canvas.getByRole('slider', { name: 'Seek' })).toBeDisabled()
  },
})
