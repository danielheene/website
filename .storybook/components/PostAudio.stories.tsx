import { expect } from 'storybook/test'

import { PostAudio } from '@/components/PostAudio'

import preview from '../preview'

// two seconds of silence, so the player has a real source without a network request
const silentWav = (() => {
  const sampleRate = 8000
  const samples = sampleRate * 2
  const view = new DataView(new ArrayBuffer(44 + samples))

  const text = (offset: number, value: string) =>
    value.split('').forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))

  text(0, 'RIFF')
  view.setUint32(4, 36 + samples, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  text(36, 'data')
  view.setUint32(40, samples, true)
  new Uint8Array(view.buffer, 44).fill(128)

  return URL.createObjectURL(new Blob([view.buffer], { type: 'audio/wav' }))
})()

const meta = preview.meta({
  component: PostAudio,
  args: {
    src: silentWav,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
})

/** The waveform the `generateAudioPeaks` task measured. */
export const WithPeaks = meta.story({
  name: 'With peaks',
  args: {
    peaks: Array.from({ length: 128 }, (_, index) =>
      Number((0.2 + 0.8 * Math.abs(Math.sin(index / 6))).toFixed(3)),
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible()
  },
})

/** Before the task ran: a placeholder waveform derived from the file URL. */
export const WithoutPeaks = meta.story({
  name: 'Without peaks',
})
