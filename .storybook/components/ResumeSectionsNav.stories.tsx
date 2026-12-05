import { expect } from 'storybook/test'

import { ResumeSectionsNav } from '@/components/ResumeSectionsNav'

import preview from '../preview'

const SECTIONS = [
  { id: 'experience', title: 'Experience' },
  { id: 'projects', title: 'Projects' },
  { id: 'skills', title: 'Skills' },
  { id: 'contact', title: 'Contact' },
]

const meta = preview.meta({
  component: ResumeSectionsNav,
  args: {
    sections: SECTIONS,
  },
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div>
        {SECTIONS.map(({ id, title }) => (
          <section key={id} id={id} className="flex h-[80vh] items-center justify-center border-b">
            <h2 className="font-mono text-3xl">{title}</h2>
          </section>
        ))}
        <Story />
      </div>
    ),
  ],
})

/** Fixed along the side of the viewport; scroll the canvas to move the highlight. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const nav = canvasElement.ownerDocument.querySelector('nav')

    await expect(nav).not.toBeNull()
  },
})

/** Without sections the navigation renders nothing. */
export const Empty = meta.story({
  args: {
    sections: [],
  },
})
