import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import {
  VoiceMessageBubble,
  voiceMessageBubbleStyles,
} from '@/components/VoiceMessageBubble/VoiceMessageBubble'

const SAMPLE_RATE = 8000

/** A mono 16-bit WAV of a gliding tone, so the stories need no remote audio file. */
const createToneUrl = (seconds: number): string => {
  const samples = SAMPLE_RATE * seconds
  const view = new DataView(new ArrayBuffer(44 + samples * 2))

  const writeText = (offset: number, text: string) =>
    [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))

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

    view.setInt16(44 + index * 2, Math.sin(2 * Math.PI * frequency * time) * 0.2 * 0x7fff, true)
  }

  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }))
}

const meta = {
  title: 'VoiceMessageBubble',
  component: VoiceMessageBubble,
  args: {
    audioSrc: createToneUrl(8),
    duration: 8,
    variant: voiceMessageBubbleStyles.defaultVariants.variant,
  },
  argTypes: {
    variant: {
      control: {
        type: 'select',
      },
      options: Object.keys(voiceMessageBubbleStyles.variants.variant),
    },
  },
  decorators: [
    (Story) => (
      <div className="w-md max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VoiceMessageBubble>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Inverse: Story = {
  args: {
    variant: 'inverse',
  },
}
