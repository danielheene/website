import { expect } from 'storybook/test'

import { Headline } from '@/components/Headline'
import { HeroMedia } from '@/components/HeroMedia'

import preview from '../preview'

const meta = preview.meta({
  component: HeroMedia,
  args: {
    slides: [],
    align: 'center',
    className: 'min-h-96',
    children: (
      <div className="container py-20">
        <Headline variant="page-title" className="text-center">
          About Me
        </Headline>
      </div>
    ),
  },
})

/**
 * A page without hero media: the brand surface keeps the white title readable in both themes
 * (it used to sit white on the light page background).
 */
export const WithoutMedia = meta.story({
  name: 'Without media',
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { name: 'About Me' })).toBeVisible()
    await expect(canvasElement.querySelector('[data-header-backdrop]')).not.toBeNull()
  },
})

export const BottomAligned = meta.story({
  name: 'Bottom aligned',
  args: {
    align: 'bottom',
  },
})
