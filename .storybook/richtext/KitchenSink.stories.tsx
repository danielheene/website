import { expect } from 'storybook/test'
import { z } from 'zod'

import { ArticleSidebar, TableOfContents } from '@/components/ArticleSidebar'
import { RichText } from '@/components/RichText'
import { extractHeadings } from '@/lib/extractHeadings'

import preview from '../preview'
import { highlightKitchenSink, KITCHEN_SINK, KITCHEN_SINK_RENDERED_BLOCKS } from './fixtures'

const LOADER_RESULT = z.object({ highlightedCode: z.record(z.string(), z.string()).optional() })

/**
 * The Kitchen Sink post (`src/lib/seed/kitchenSink.ts`, seeded by `bun run seed:posts`): every
 * prose style, image and video layout and block a post can hold, in the article layout of the
 * post page. Uploads and relations are filled in from local fixtures, code is highlighted by a
 * loader, and the post navigation renders with its view.
 */
const meta = preview.meta({
  title: 'Kitchen Sink',
  component: RichText,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    data: KITCHEN_SINK,
    renderedBlocks: KITCHEN_SINK_RENDERED_BLOCKS,
  },
  loaders: [async () => ({ highlightedCode: await highlightKitchenSink() })],
  render: (args, { loaded }) => {
    const { highlightedCode } = LOADER_RESULT.parse(loaded)

    return (
      <div className="container pt-20 pb-32">
        <div className="grid w-full items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <article className="min-w-0 lg:col-span-8">
            <RichText {...args} highlightedCode={highlightedCode} />
          </article>
          <ArticleSidebar
            className="lg:col-span-4"
            sections={[
              {
                title: 'On This Page',
                children: <TableOfContents headings={extractHeadings(KITCHEN_SINK)} />,
              },
            ]}
          />
        </div>
      </div>
    )
  },
})

/** The post page's article column, with the table of contents beside it. */
export const Article = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Text formats', level: 2 })).toBeVisible()
    await expect(canvas.getByRole('complementary', { name: 'Key Takeaways' })).toBeInTheDocument()
    await expect(canvas.queryByText('unknown node')).toBeNull()
  },
})
