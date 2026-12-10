import { Fragment } from 'react'

import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Badge, badgeStyles } from '@/components/Badge/Badge'
import { Separator } from '@/components/Separator'

// SAFETY: Object.keys of a variant map lists exactly its keys
const variantKeys = <T extends object>(variants: T) => Object.keys(variants) as (keyof T & string)[]

const meta = {
  title: 'Badge',
  component: Badge,
  args: {
    color: badgeStyles.defaultVariants.color,
    style: badgeStyles.defaultVariants.style,
    size: badgeStyles.defaultVariants.size,
    children: 'Badge Label',
  },
  argTypes: {
    color: {
      control: {
        type: 'select',
      },
      options: Object.keys(badgeStyles.variants.color),
      table: {
        defaultValue: {
          summary: 'neutral',
        },
      },
    },
    style: {
      control: {
        type: 'select',
      },
      options: Object.keys(badgeStyles.variants.style),
      table: {
        defaultValue: {
          summary: 'outline',
        },
      },
    },
    size: {
      control: {
        type: 'select',
      },
      options: Object.keys(badgeStyles.variants.size),
      table: {
        defaultValue: {
          summary: 'md',
        },
      },
    },
  },
} satisfies Meta<typeof Badge>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Default',
}

export const AllOptions: Story = {
  argTypes: {
    color: {
      control: false,
    },
    style: {
      control: false,
    },
    size: {
      control: false,
    },
  },

  render: () => (
    <div className="flex shrink-0 grow-0 flex-col gap-4">
      {variantKeys(badgeStyles.variants.size).map((size) => (
        <Fragment key={size}>
          <h3 className="font-mono font-bold">{size.toUpperCase()}:</h3>
          <div key={size} className="flex shrink-0 grow-0 flex-row gap-2">
            {variantKeys(badgeStyles.variants.color).map((color) => (
              <div key={color} className="flex shrink-0 grow-0 flex-col items-center gap-2">
                {variantKeys(badgeStyles.variants.style).map((style) => (
                  <Badge key={style} color={color} size={size} style={style}>
                    Label
                  </Badge>
                ))}
              </div>
            ))}
          </div>
          <Separator />
        </Fragment>
      ))}
    </div>
  ),
}
