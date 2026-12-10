import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Switch } from '@/components/Switch/Switch'

const meta = {
  title: 'Switch',
  component: Switch,
  args: {
    checked: false,
    'aria-label': 'Dark mode',
  },
  argTypes: {
    checked: {
      control: {
        type: 'boolean',
      },
    },
  },
} satisfies Meta<typeof Switch>

export default meta

type Story = StoryObj<typeof meta>

export const Unchecked: Story = {
  args: {
    checked: false,
  },
}

export const Checked: Story = {
  args: {
    checked: true,
  },
}

/**
 * Uncontrolled: `checked`/`onCheckedChange` are omitted so the component falls
 * back to its internal state and can be toggled directly in the canvas.
 */
export const Interactive: Story = {
  args: {
    checked: undefined,
  },
}

/** Both states side by side, to verify the thumb and track in either theme. */
export const BothStates: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Switch checked={false} aria-label="Off" />
      <Switch checked={true} aria-label="On" />
    </div>
  ),
}

/**
 * Inside a control that already is the switch: the indicator is hidden from
 * assistive tech and out of the tab order, so only the button is announced.
 */
export const Presentational: Story = {
  render: () => (
    <button type="button" role="switch" aria-checked={true} className="flex items-center gap-3">
      <span>Dark Mode</span>
      <Switch checked={true} presentational />
    </button>
  ),
  play: async ({ canvas }) => {
    const switches = canvas.getAllByRole('switch')

    await expect(switches).toHaveLength(1)
    await expect(switches[0]).toHaveAccessibleName('Dark Mode')
  },
}
