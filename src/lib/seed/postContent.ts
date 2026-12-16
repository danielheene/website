import { FEATURE_CARD_COLORS } from '@/blocks/FeatureCardsBlock/constants'
import {
  block,
  chance,
  codeBlock,
  heading,
  horizontalRule,
  icon,
  internalLink,
  IS_BOLD,
  IS_CODE,
  IS_ITALIC,
  IS_STRIKETHROUGH,
  IS_SUBSCRIPT,
  IS_SUPERSCRIPT,
  IS_UNDERLINE,
  link,
  list,
  paragraph,
  pick,
  pickSome,
  quote,
  type Random,
  relationship,
  root,
  table,
  text,
  upload,
  type UploadDisplay,
} from '@/lib/seed/lexical'
import type { SupportedLanguage } from '@/lib/shiki'
import type { BlogPostData } from '@/types/payload'

/** Any serialized Lexical node; the builders in `lexical.ts` give each its full shape. */
export type LexicalNode = { type: string }

/** The rows of a post's `sidebar` blocks field. */
export type SidebarBlockData = NonNullable<BlogPostData['sidebar']>[number]

/** What a seeded post's content can point at: media it embeds, posts it links or references. */
export type PostContentContext = {
  random: Random
  imageIds: string[]
  /** One placeholder per video relation (`SeedVideoPool.claim`); no videos without it. */
  video?: () => string
  relatedPostIds: string[]
}

export const INTROS = [
  'Most teams discover this the hard way, usually two sprints after the decision was made.',
  'There is a version of this that works on day one and a version that still works in year three.',
  'The tooling has improved enormously, which makes the remaining sharp edges easier to miss.',
  'This started as a footnote in a code review and turned into a working convention.',
  'Every project reaches a point where the shortcut stops paying for itself.',
] as const

export const BODY_PARAGRAPHS = [
  'The trade-off is rarely between good and bad; it is between two kinds of future work. Picking deliberately is most of the job.',
  'Start from the constraint that actually binds. Everything downstream gets simpler once that is named explicitly.',
  'Conventions beat configuration when the team is small, and configuration beats conventions once it is not. Knowing which side you are on matters more than the choice itself.',
  'Prefer the boring option until you can articulate why it fails. That articulation is the design document.',
  'Measure before optimizing, but measure the thing users feel rather than the thing that is easy to instrument.',
  'A migration nobody can review is a migration nobody can revert. Keep the diff readable and the rollback obvious.',
  'The first version of anything is a guess about the problem. Ship it small enough that being wrong is cheap.',
  'Naming is where the design leaks out. If a name needs a comment, the boundary it describes is probably in the wrong place.',
] as const

export const QUOTES = [
  'Content modeling is the part everyone skips and everyone regrets skipping.',
  'The best abstraction is the one you did not need to write.',
  'Every configuration flag is a promise to support two code paths forever.',
  'Fast feedback is worth more than clever architecture.',
] as const

export const SECTION_HEADINGS = [
  'Why this matters',
  'Getting the model right',
  'Common pitfalls',
  'Implementation notes',
  'Performance considerations',
  'Testing the result',
  'Where it breaks down',
  'A worked example',
  'Trade-offs',
  'Rolling it out',
  'What I would do differently',
] as const

const SUBSECTION_HEADINGS = [
  'The short version',
  'A closer look',
  'Edge cases',
  'One more thing',
  'Under the hood',
] as const

export const TAKEAWAY_ITEMS = [
  'Name the constraint before naming the solution',
  'Keep the reversible decisions reversible',
  'Push validation to the edges of the system',
  'Document the why, not the what',
  'Delete the abstraction that only has one caller',
  'Make the failure mode loud and early',
] as const

export const STEP_ITEMS = [
  'Model the content',
  'Render it end to end',
  'Add the failing test',
  'Ship behind a flag',
  'Measure, then remove the flag',
] as const

export const CODE_SNIPPETS: {
  code: string
  language: SupportedLanguage
}[] = [
  {
    language: 'typescript',
    code: `export const load = async (slug: string) => {\n  'use cache'\n  cacheTag('posts')\n\n  return payload.find({\n    collection: 'posts',\n    where: { slug: { equals: slug } },\n  })\n}`,
  },
  {
    language: 'typescript',
    code: `type Result<T, E = Error> =\n  | { ok: true; value: T }\n  | { ok: false; error: E }\n\nexport const attempt = async <T>(fn: () => Promise<T>): Promise<Result<T>> => {\n  try {\n    return { ok: true, value: await fn() }\n  } catch (error) {\n    return { ok: false, error: error as Error }\n  }\n}`,
  },
  {
    language: 'javascript',
    code: `const debounce = (fn, wait) => {\n  let timer\n  return (...args) => {\n    clearTimeout(timer)\n    timer = setTimeout(() => fn(...args), wait)\n  }\n}`,
  },
  {
    language: 'css',
    code: `.prose :where(pre) {\n  overflow-x: auto;\n  border-radius: 0.5rem;\n  padding-block: 1rem;\n}`,
  },
  {
    language: 'bash',
    code: `docker compose up -d\nbun run migrate\nbun run dev`,
  },
  {
    language: 'json',
    code: `{\n  "compilerOptions": {\n    "strict": true,\n    "noUncheckedIndexedAccess": true\n  }\n}`,
  },
]

export const LINKS = [
  {
    label: 'Payload docs',
    url: 'https://payloadcms.com/docs',
  },
  {
    label: 'the Next.js caching guide',
    url: 'https://nextjs.org/docs/app/getting-started/caching',
  },
  {
    label: 'the TypeScript handbook',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
  },
] as const

export const ICONS = [
  'mdi:github',
  'mdi:language-typescript',
  'mdi:lightbulb-on-outline',
  'mdi:check-circle-outline',
  'mdi:alert-outline',
] as const

const TABLE_ROWS = [
  ['Approach', 'Setup', 'Runtime cost', 'Good for'],
  ['Static generation', 'Low', 'None', 'Content that rarely changes'],
  ['Cached fetch', 'Medium', 'On invalidation', 'Content edited in a CMS'],
  ['Dynamic render', 'Low', 'Every request', 'Per-user data'],
]

const UPLOAD_LAYOUTS: { fields: UploadDisplay; format: '' | 'left' | 'right' }[] = [
  { fields: { display: 'block', size: '1/1' }, format: '' },
  { fields: { display: 'block', size: '2/3' }, format: '' },
  { fields: { display: 'block', size: '1/2' }, format: 'left' },
  { fields: { display: 'inline', size: '1/3' }, format: '' },
  { fields: { display: 'inline', size: '1/4' }, format: 'right' },
]

const TEXT_FORMATS = [
  IS_BOLD,
  IS_ITALIC,
  IS_UNDERLINE,
  IS_STRIKETHROUGH,
  IS_CODE,
  IS_BOLD | IS_ITALIC,
] as const

/** A custom link entry, as the `links` array of a link group stores it. */
export const customLinkEntry = (label: string, url: string) => ({
  link: {
    linkType: 'custom' as const,
    newTab: true,
    text: label,
    url,
    doc: null,
  },
})

export const highlightBox = (children: LexicalNode[], title?: string) =>
  block('HighlightBoxBlock', { title, content: root(children) })

export const linkGroup = (entries: { label: string; url: string }[]) =>
  block('LinkGroupBlock', {
    links: entries.map(({ label, url }) => customLinkEntry(label, url)),
  })

type FeatureCard = {
  size: 'third' | 'half' | 'twoThirds' | 'full'
  color: (typeof FEATURE_CARD_COLORS)[number]
  title: string
  text?: string
  image?: string
  // required: the card's link fields reject a card without one
  link: { label: string; url: string }
}

export const featureCards = (cardsHeading: string | undefined, cards: FeatureCard[]) =>
  block('FeatureCardsBlock', {
    heading: cardsHeading,
    cards: cards.map(({ link: cardLink, ...card }) => ({
      ...card,
      link: customLinkEntry(cardLink.label, cardLink.url).link,
    })),
  })

/** A paragraph mixing plain runs with a few random text formats. */
const formattedParagraph = (random: Random): LexicalNode =>
  paragraph(
    pick(random, BODY_PARAGRAPHS)
      .split(/(?<=[.,;]) /)
      .map((part, index) =>
        text(`${part} `, index % 2 === 1 && chance(random, 0.7) ? pick(random, TEXT_FORMATS) : 0),
      ),
  )

const iconParagraph = (random: Random): LexicalNode => {
  const [first, second] = pickSome(random, ICONS, 2)

  return paragraph([
    icon(first),
    text(' Icons sit inline with the text, '),
    icon(second),
    text(' and scale with the font size.'),
  ])
}

type ElementBuilder = {
  /** Whether the context has what the element needs, e.g. an image to embed. */
  available?: (context: PostContentContext) => boolean
  build: (context: PostContentContext) => LexicalNode[]
}

/** Every content element a post section can hold; `postArticle` picks from these at random. */
const ELEMENTS: ElementBuilder[] = [
  { build: ({ random }) => [paragraph(pick(random, BODY_PARAGRAPHS))] },
  { build: ({ random }) => [formattedParagraph(random)] },
  {
    build: ({ random }) => {
      const target = pick(random, LINKS)

      return [
        paragraph([
          text('There is more background in '),
          link(target.label, target.url),
          text(', which covers the edge cases this glosses over.'),
        ]),
      ]
    },
  },
  {
    available: ({ relatedPostIds }) => relatedPostIds.length > 0,
    build: ({ random, relatedPostIds }) => [
      paragraph([
        text('This builds on '),
        internalLink('an earlier post', 'posts', pick(random, relatedPostIds)),
        text(', so skim that first if the terms are new.'),
      ]),
    ],
  },
  { build: ({ random }) => [iconParagraph(random)] },
  {
    build: ({ random }) => [
      paragraph(pick(random, QUOTES), pick(random, ['center', 'right', 'justify'] as const)),
    ],
  },
  {
    build: ({ random }) => [
      paragraph(pick(random, BODY_PARAGRAPHS)),
      paragraph(pick(random, BODY_PARAGRAPHS), '', 1 + Math.floor(random() * 2)),
    ],
  },
  {
    build: ({ random }) => [
      heading(pick(random, SUBSECTION_HEADINGS), pick(random, ['h3', 'h4'] as const)),
      paragraph(pick(random, BODY_PARAGRAPHS)),
    ],
  },
  {
    build: ({ random }) => [
      list(
        pickSome(random, TAKEAWAY_ITEMS, 2 + Math.floor(random() * 3)),
        pick(random, ['bullet', 'number', 'check'] as const),
      ),
    ],
  },
  {
    build: ({ random }) => {
      const [first, second, ...rest] = pickSome(random, TAKEAWAY_ITEMS, 4)

      return [
        list(
          [first, { nested: pickSome(random, STEP_ITEMS, 2), listType: 'number' }, second, ...rest],
          'bullet',
        ),
      ]
    },
  },
  {
    build: ({ random }) => [
      chance(random, 0.5)
        ? quote(pick(random, QUOTES))
        : quote([text(pick(random, QUOTES)), text(' — a reviewer, probably', IS_ITALIC)]),
    ],
  },
  {
    build: ({ random }) => {
      const snippet = pick(random, CODE_SNIPPETS)

      return [codeBlock(snippet.code, snippet.language)]
    },
  },
  {
    build: ({ random }) => [
      highlightBox(
        [
          paragraph(pick(random, BODY_PARAGRAPHS)),
          list(pickSome(random, TAKEAWAY_ITEMS, 3), 'bullet'),
        ],
        'Key Takeaways',
      ),
    ],
  },
  {
    build: ({ random }) => [
      featureCards(
        chance(random, 0.5) ? pick(random, SUBSECTION_HEADINGS) : undefined,
        pick(random, [
          ['third', 'third', 'third'],
          ['half', 'half'],
          ['twoThirds', 'third'],
        ] as const).map((size) => ({
          size,
          color: pick(random, FEATURE_CARD_COLORS),
          title: pick(random, TAKEAWAY_ITEMS),
          text: pick(random, BODY_PARAGRAPHS),
          link: pick(random, LINKS),
        })),
      ),
    ],
  },
  { build: ({ random }) => [linkGroup(pickSome(random, LINKS, 2 + Math.floor(random() * 2)))] },
  { build: () => [table(TABLE_ROWS)] },
  {
    available: ({ imageIds }) => imageIds.length > 0,
    build: ({ random, imageIds }) => {
      const { fields, format } = pick(random, UPLOAD_LAYOUTS)

      // a floated image needs text after it to wrap around
      return [
        upload('images', pick(random, imageIds), fields, format),
        paragraph(pick(random, BODY_PARAGRAPHS)),
        ...(fields.display === 'inline' ? [paragraph(pick(random, BODY_PARAGRAPHS))] : []),
      ]
    },
  },
  {
    available: ({ video }) => video !== undefined,
    build: ({ random, video }) => {
      const { fields, format } = pick(random, UPLOAD_LAYOUTS)

      return [
        upload('videos', video?.() ?? '', fields, format),
        paragraph(pick(random, BODY_PARAGRAPHS)),
        ...(fields.display === 'inline' ? [paragraph(pick(random, BODY_PARAGRAPHS))] : []),
      ]
    },
  },
  {
    available: ({ relatedPostIds }) => relatedPostIds.length > 0,
    build: ({ random, relatedPostIds }) => [relationship('posts', pick(random, relatedPostIds))],
  },
  { build: () => [horizontalRule()] },
]

/**
 * A full article: an intro, then 4-7 sections of a heading, a paragraph and 2-4 elements picked
 * at random from everything the post editor offers (text formats, alignment, indentation, lists,
 * quotes, icons, links, tables, images, videos, relationships and the rich-text blocks).
 */
export const postArticle = (title: string, context: PostContentContext): LexicalNode[] => {
  const { random } = context
  const elements = ELEMENTS.filter(({ available }) => !available || available(context))

  const nodes: LexicalNode[] = [
    paragraph([
      text(`${pick(random, INTROS)} `),
      text(title, IS_BOLD),
      text(' is no exception — the details below are what actually changed the outcome.'),
    ]),
  ]

  const sectionCount = 4 + Math.floor(random() * 4)

  for (const sectionHeading of pickSome(random, SECTION_HEADINGS, sectionCount)) {
    nodes.push(heading(sectionHeading, 'h2'), paragraph(pick(random, BODY_PARAGRAPHS)))

    for (const element of pickSome(random, elements, 2 + Math.floor(random() * 3))) {
      nodes.push(...element.build(context))
    }
  }

  nodes.push(
    paragraph([
      text('Seed data should look like the real thing'),
      text('1', IS_SUPERSCRIPT),
      text(' — otherwise the layout only breaks in production, where H'),
      text('2', IS_SUBSCRIPT),
      text('O and coffee are in short supply.'),
    ]),
  )

  // the series buttons close an article: always a previous one, sometimes a next one too
  if (context.relatedPostIds.length > 0 && chance(random, 0.5)) {
    const [previous, next] = pickSome(random, context.relatedPostIds, 2)

    nodes.push(
      block('PostNavigationBlock', {
        previous: { post: previous, title: null },
        next: { post: chance(random, 0.5) ? (next ?? null) : null, title: null },
      }),
    )
  }

  return nodes
}

/** Sidebar blocks for a seeded post: sometimes its own links, sometimes a shared menu, or none. */
export const postSidebar = (random: Random, menuIds: string[]): SidebarBlockData[] => [
  ...(chance(random, 0.6)
    ? [
        {
          blockType: 'SidebarLinksBlock' as const,
          title: pick(random, ['Links', 'Further reading', 'Resources']),
          links: pickSome(random, LINKS, 2 + Math.floor(random() * 2)).map(({ label, url }) =>
            customLinkEntry(label, url),
          ),
        },
      ]
    : []),
  ...(menuIds.length > 0 && chance(random, 0.4)
    ? [{ blockType: 'SidebarNavMenuBlock' as const, menu: pick(random, menuIds) }]
    : []),
]
