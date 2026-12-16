import { expect } from 'storybook/test'
import { z } from 'zod'

import { CodeBlockShell } from '@/blocks/CodeBlock/Renderer/CodeBlockShell'
import { highlightCode } from '@/lib/shiki'

import preview from '../preview'

const LOADER_RESULT = z.object({ html: z.string().optional() })

const CODE = `import { getPayload } from 'payload'

export const fetchPost = async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    depth: 1,
  })

  return docs[0] ?? null
}`

const meta = preview.meta({
  component: CodeBlockShell,
  parameters: {
    layout: 'padded',
  },
  args: {
    code: CODE,
    language: 'typescript',
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-3xl">
        <Story />
      </div>
    ),
  ],
})

/**
 * Highlighted as the server does it: Shiki emits both themes as custom properties, so the theme
 * toggle switches the colors without highlighting again. The loader runs Shiki in the browser.
 */
export const Highlighted = meta.story({
  loaders: [async () => ({ html: await highlightCode({ code: CODE, language: 'typescript' }) })],
  render: (args, { loaded }) => (
    <CodeBlockShell {...args} html={LOADER_RESULT.parse(loaded).html} />
  ),
  play: async ({ canvas }) => {
    // shown on hover and focus only
    await expect(canvas.getByRole('button', { name: 'Copy code' })).toBeInTheDocument()
    await expect(canvas.getAllByText(/fetchPost/)[0]).toBeVisible()
  },
})

/** A caller that did not highlight ahead of time gets the plain code, still with line numbers. */
export const Plain = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/fetchPost/)[0]).toBeVisible()
  },
})
