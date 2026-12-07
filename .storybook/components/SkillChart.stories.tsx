import { expect } from 'storybook/test'

import { SkillChart, type SkillChartTag } from '@/blocks/ResumeExperienceBlock/Renderer/SkillChart'

import preview from '../preview'

const tag = (title: string, interval: number, type: SkillChartTag['type']): SkillChartTag => {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return { id: slug, slug, title, interval, type }
}

const LANGUAGES = [
  tag('TypeScript', 96, 'programmingLanguages'),
  tag('JavaScript', 156, 'programmingLanguages'),
  tag('PHP', 60, 'programmingLanguages'),
  tag('Python', 24, 'programmingLanguages'),
  tag('Go', 12, 'programmingLanguages'),
  tag('Rust', 6, 'programmingLanguages'),
]

const FRAMEWORKS = [
  tag('React', 108, 'frameworksAndLibraries'),
  tag('Next.js', 72, 'frameworksAndLibraries'),
  tag('Vue', 30, 'frameworksAndLibraries'),
]

const TOOLING = [
  tag('Docker', 84, 'toolingAndPlatforms'),
  tag('GitHub Actions', 48, 'toolingAndPlatforms'),
]

const meta = preview.meta({
  component: SkillChart,
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      // the chart sits in the résumé's primary section, white on primary
      <div className="max-w-xl bg-primary p-8 text-white">
        <Story />
      </div>
    ),
  ],
  args: {
    skillTags: [...LANGUAGES, ...FRAMEWORKS, ...TOOLING],
  },
})

/** Several skill types: the buttons cycle through them and wrap around at either end. */
export const SkillTypes = meta.story({
  play: async ({ canvas, userEvent }) => {
    const heading = canvas.getByRole('heading', { level: 3 })

    await expect(heading).toHaveTextContent('Programming Languages')
    // six languages, of which the five longest-used are shown, Rust is not
    await expect(canvas.getAllByRole('listitem').filter((item) => item.textContent)).toHaveLength(5)
    await expect(canvas.queryByText('Rust')).not.toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: 'Next skill type' }))
    await expect(heading).toHaveTextContent('Frameworks & Libraries')
    await expect(canvas.getByText('React')).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: 'Previous skill type' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Previous skill type' }))
    await expect(heading).toHaveTextContent('Tooling & Platforms')
  },
})

/** Only one skill type has tags, so there is nothing to switch to. */
export const SingleSkillType = meta.story({
  args: {
    skillTags: FRAMEWORKS,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Frameworks & Libraries',
    )
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument()
  },
})

/** Without tags, or only tags never used in a job, the chart renders nothing. */
export const Empty = meta.story({
  args: {
    skillTags: [tag('Elixir', 0, 'programmingLanguages')],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).not.toBeInTheDocument()
  },
})
