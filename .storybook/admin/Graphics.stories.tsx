import { expect } from 'storybook/test'

// the folders, not the barrel: it also exports the admin navigation, which needs Payload's providers
import { Icon } from '@/components/AdminPanel/Icon'
import { Logo } from '@/components/AdminPanel/Logo'

import preview from '../preview'

/**
 * The admin's own graphics (`admin.components.graphics` in `payload.config.ts`): the logo on the
 * login screen and the icon in the navigation.
 */
const meta = preview.meta({
  title: 'Graphics',
  parameters: {
    layout: 'centered',
  },
})

/** The login screen's logo, five sixths of the form's width. */
export const AdminLogo = meta.story({
  name: 'Logo',
  render: () => (
    <div className="w-96">
      <Logo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toBeInTheDocument()
  },
})

/** The navigation icon, sized by the font size and colored by `currentColor`. */
export const AdminIcon = meta.story({
  name: 'Icon',
  render: () => (
    <div className="flex items-center gap-6 text-foreground">
      <span className="text-base">
        <Icon />
      </span>
      <span className="text-2xl">
        <Icon />
      </span>
      <span className="text-5xl text-primary">
        <Icon />
      </span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(3)
  },
})
