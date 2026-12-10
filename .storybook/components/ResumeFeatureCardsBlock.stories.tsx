import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ResumeFeatureCardsBlockRenderer } from '@/blocks/ResumeFeatureCardsBlock/Renderer'

const meta = {
  title: 'ResumeFeatureCardsBlock',
  component: ResumeFeatureCardsBlockRenderer,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    blockType: 'ResumeFeatureCardsBlock',
  },
  argTypes: {
    blockType: {
      table: {
        disable: true,
      },
    },
  },
} satisfies Meta<typeof ResumeFeatureCardsBlockRenderer>

export default meta

type Story = StoryObj<typeof meta>

export const Complete: Story = {
  render: (props) => (
    <div className="py-[25vh]">
      <ResumeFeatureCardsBlockRenderer {...props} />
    </div>
  ),
}
