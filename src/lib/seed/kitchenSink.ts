import { chunk } from 'lodash-es'

import { FEATURE_CARD_COLORS } from '@/blocks/FeatureCardsBlock/constants'
import {
  block,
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
  linebreak,
  link,
  list,
  paragraph,
  quote,
  relationship,
  table,
  text,
  upload,
} from '@/lib/seed/lexical'
import {
  customLinkEntry,
  featureCards,
  highlightBox,
  ICONS,
  type LexicalNode,
  type SidebarBlockData,
  linkGroup,
  LINKS,
} from '@/lib/seed/postContent'

export const KITCHEN_SINK_TITLE = 'Kitchen Sink'
export const KITCHEN_SINK_SLUG = 'kitchen-sink'

type KitchenSinkContext = {
  /** An image to embed; the media sections are left out without one. */
  imageId?: string
  /** One placeholder per video relation (`SeedVideoPool.claim`); no video section without it. */
  video?: () => string
  /** A post to link and reference; the internal link and relationship are left out without one. */
  relatedPostId?: string
}

const LOREM =
  'Typography is the part of a design nobody notices until it is wrong. This paragraph exists to show how body copy wraps, how long lines read, and where the rhythm of the column breaks down.'

const sectionIntro = (value: string) => paragraph([text(value, IS_ITALIC)])

const textFormats = (): LexicalNode[] => [
  heading('Text formats', 'h2'),
  sectionIntro('Every inline format the editor offers, alone and combined.'),
  paragraph([text('Plain text with no format applied.')]),
  paragraph([text('Bold', IS_BOLD), text(' — strong emphasis.')]),
  paragraph([text('Italic', IS_ITALIC), text(' — emphasis.')]),
  paragraph([text('Underline', IS_UNDERLINE), text(' — underlined text.')]),
  paragraph([text('Strikethrough', IS_STRIKETHROUGH), text(' — removed text.')]),
  paragraph([
    text('Inline code', IS_CODE),
    text(' — identifiers such as '),
    text('useCache()', IS_CODE),
    text('.'),
  ]),
  paragraph([
    text('Subscript and superscript: H'),
    text('2', IS_SUBSCRIPT),
    text('O and E = mc'),
    text('2', IS_SUPERSCRIPT),
    text('.'),
  ]),
  paragraph([
    text('Combined: '),
    text('bold italic', IS_BOLD | IS_ITALIC),
    text(', '),
    text('bold underline', IS_BOLD | IS_UNDERLINE),
    text(', '),
    text('italic strikethrough', IS_ITALIC | IS_STRIKETHROUGH),
    text(', '),
    text('bold code', IS_BOLD | IS_CODE),
    text(' and '),
    text('everything at once', IS_BOLD | IS_ITALIC | IS_UNDERLINE | IS_STRIKETHROUGH),
    text('.'),
  ]),
  paragraph([
    text('A soft line break (Shift+Enter) ends this line'),
    linebreak(),
    text('and this one continues in the same paragraph.'),
  ]),
  paragraph(LOREM),
]

const links = (relatedPostId: string | undefined): LexicalNode[] => [
  heading('Links and icons', 'h2'),
  sectionIntro(
    'External links open in a new tab; internal links point at a document of this site.',
  ),
  paragraph([
    text('An external link to '),
    link(LINKS[0].label, LINKS[0].url),
    text(', and one that stays in the same tab: '),
    link('the Lexical playground', 'https://playground.lexical.dev', false),
    text('.'),
  ]),
  ...(relatedPostId
    ? [
        paragraph([
          text('An internal link to '),
          internalLink('another post', 'posts', relatedPostId),
          text(', and a bold one: '),
          internalLink('read it next', 'posts', relatedPostId, IS_BOLD),
          text('.'),
        ]),
      ]
    : []),
  paragraph([
    text('Inline icons: '),
    ...ICONS.flatMap((name) => [icon(name), text(' ')]),
    text('— each one scales with the text around it.'),
  ]),
]

const headings = (): LexicalNode[] => [
  heading('Headings', 'h2'),
  sectionIntro('The editor offers h2 to h4; h1 belongs to the page title.'),
  heading('A third-level heading', 'h3'),
  paragraph('Body text after an h3, to show the spacing between the two.'),
  heading('A fourth-level heading', 'h4'),
  paragraph('Body text after an h4.'),
]

const alignment = (): LexicalNode[] => [
  heading('Alignment and indentation', 'h2'),
  sectionIntro('Paragraphs and headings can be aligned; paragraphs can be indented.'),
  paragraph([text('Left aligned. ', IS_BOLD), text(LOREM)], 'left'),
  paragraph([text('Centered. ', IS_BOLD), text(LOREM)], 'center'),
  paragraph([text('Right aligned. ', IS_BOLD), text(LOREM)], 'right'),
  paragraph([text('Justified. ', IS_BOLD), text(LOREM)], 'justify'),
  heading('A centered heading', 'h3', 'center'),
  paragraph([text('Indented once. ', IS_BOLD), text(LOREM)], '', 1),
  paragraph([text('Indented twice. ', IS_BOLD), text(LOREM)], '', 2),
  paragraph([text('Indented three times. ', IS_BOLD), text(LOREM)], '', 3),
]

const lists = (): LexicalNode[] => [
  heading('Lists', 'h2'),
  sectionIntro('Bulleted, numbered and check lists, flat and nested.'),
  heading('Bulleted', 'h3'),
  list(
    [
      'First item',
      'Second item with a longer text that wraps onto a second line in a narrow column',
      'Third item',
    ],
    'bullet',
  ),
  heading('Numbered', 'h3'),
  list(['Install the dependencies', 'Run the migrations', 'Start the dev server'], 'number'),
  heading('Numbered, starting at 4', 'h3'),
  list(['Fourth step', 'Fifth step'], 'number', { start: 4 }),
  heading('Check list', 'h3'),
  list(['Done (checked)', 'Open (unchecked)', 'Done again', 'Still open'], 'check'),
  heading('Nested', 'h3'),
  list(
    [
      'A bulleted parent',
      { nested: ['A numbered child', 'Another numbered child'], listType: 'number' },
      'A second parent',
      { nested: ['A bulleted child', { nested: ['A grandchild'] }] },
      [text('A parent with '), text('formatting', IS_BOLD), text(' and '), text('code', IS_CODE)],
    ],
    'bullet',
  ),
]

/**
 * The article flow the Tailwind Typography demo checks: stacked headings, inline code in headings
 * and link text, a loose numbered list with bold lead-ins and nested bullets, and the spacing of
 * paragraphs around all of it.
 */
const articleFlow = (): LexicalNode[] => [
  heading('Article flow', 'h2'),
  heading('Stacked headings should still look right', 'h3'),
  paragraph(
    'An h3 directly below an h2 needs less space between the two than a heading that follows a paragraph.',
  ),
  heading('When a heading comes after a paragraph', 'h3'),
  paragraph('Then it needs a bit more room above it, so the section break reads as one.'),
  list(
    [
      [text('Lead-ins in bold. ', IS_BOLD), text(LOREM)],
      { nested: ['A short nested item', 'Another short one', 'A third, so it reads as a list'] },
      [text('A second item. ', IS_BOLD), text('Followed by a nested list of its own.')],
      { nested: ['Nested once', { nested: ['Nested twice', 'Deeper than this is too deep'] }] },
      [text('A closing item ', IS_BOLD), text('without anything nested below it.')],
    ],
    'number',
  ),
  paragraph('A closing sentence after the list, to show the spacing below it.'),
  heading([text('Sometimes a heading holds '), text('code', IS_CODE)], 'h3'),
  paragraph([
    text('And a link can be code too: '),
    link('tailwindcss/typography', 'https://github.com/tailwindcss/typography', true, IS_CODE),
    text('.'),
  ]),
  heading([text('An '), text('h4', IS_CODE), text(' with code in it')], 'h4'),
  paragraph([
    text('Headings stop at '),
    text('h4', IS_CODE),
    text(': the editor offers no '),
    text('h5', IS_CODE),
    text(' or '),
    text('h6', IS_CODE),
    text('.'),
  ]),
  heading('Stacked h3', 'h3'),
  heading('Directly followed by an h4', 'h4'),
  paragraph('With luck, the headings above this paragraph sit close together but stay apart.'),
]

const quotes = (): LexicalNode[] => [
  heading('Quotes', 'h2'),
  quote('Content modeling is the part everyone skips and everyone regrets skipping.'),
  quote([
    text('A quote with '),
    text('formatting', IS_BOLD),
    text(' and '),
    link('a link', LINKS[1].url),
    text(' inside it.'),
  ]),
]

const code = (): LexicalNode[] => [
  heading('Code', 'h2'),
  sectionIntro('Code blocks are highlighted on the server, per language.'),
  codeBlock(
    `export const load = async (slug: string) => {\n  'use cache'\n  cacheTag('posts')\n\n  return payload.find({ collection: 'posts', where: { slug: { equals: slug } } })\n}`,
    'typescript',
  ),
  codeBlock(
    `const sum = (...values) => values.reduce((total, value) => total + value, 0)`,
    'javascript',
  ),
  codeBlock(`.prose :where(pre) {\n  overflow-x: auto;\n  border-radius: 0.5rem;\n}`, 'css'),
  codeBlock(`docker compose up -d\nbun run migrate`, 'bash'),
  codeBlock(`{\n  "name": "kitchen-sink",\n  "private": true\n}`, 'json'),
  codeBlock(`- const before = 1\n+ const after = 2`, 'diff'),
]

const tables = (): LexicalNode[] => [
  heading('Tables', 'h2'),
  heading('With a header row', 'h3'),
  table([
    ['Approach', 'Setup', 'Runtime cost'],
    ['Static generation', 'Low', 'None'],
    ['Cached fetch', 'Medium', 'On invalidation'],
    ['Dynamic render', 'Low', 'Every request'],
  ]),
  heading('With a header row and column', 'h3'),
  table(
    [
      ['Feature', 'Pages', 'Posts', 'Topics'],
      ['Drafts', 'Yes', 'Yes', 'Yes'],
      ['Sidebar', 'Rich text only', 'Yes', 'No'],
      ['Hero', 'Yes', 'Yes', 'Yes'],
    ],
    { headerColumn: true },
  ),
]

const media = (imageId: string): LexicalNode[] => [
  heading('Images', 'h2'),
  sectionIntro(
    'Each display and size an image offers: on its own row, or floated with text wrapping around it.',
  ),
  heading('Block, full width', 'h3'),
  upload('images', imageId, { display: 'block', size: '1/1' }),
  heading('Block, two thirds, centered', 'h3'),
  upload('images', imageId, { display: 'block', size: '2/3' }),
  heading('Block, half, aligned left', 'h3'),
  upload('images', imageId, { display: 'block', size: '1/2' }, 'left'),
  heading('Block, one third, aligned right', 'h3'),
  upload('images', imageId, { display: 'block', size: '1/3' }, 'right'),
  heading('Inline, one third, floated left', 'h3'),
  upload('images', imageId, { display: 'inline', size: '1/3' }),
  paragraph(LOREM),
  paragraph(LOREM),
  heading('Inline, one quarter, floated right', 'h3'),
  upload('images', imageId, { display: 'inline', size: '1/4' }, 'right'),
  paragraph(LOREM),
  paragraph(LOREM),
]

const videos = (video: () => string): LexicalNode[] => [
  heading('Videos', 'h2'),
  sectionIntro('A video takes the same display and size options as an image.'),
  heading('Block, full width', 'h3'),
  upload('videos', video(), { display: 'block', size: '1/1' }),
  heading('Block, half, aligned left', 'h3'),
  upload('videos', video(), { display: 'block', size: '1/2' }, 'left'),
  heading('Inline, one third, floated right', 'h3'),
  upload('videos', video(), { display: 'inline', size: '1/3' }, 'right'),
  paragraph(LOREM),
  paragraph(LOREM),
]

const relationships = (relatedPostId: string): LexicalNode[] => [
  heading('Relationships', 'h2'),
  sectionIntro('A relationship node embeds a reference to another document.'),
  relationship('posts', relatedPostId),
]

const postNavigation = (relatedPostId: string): LexicalNode[] => [
  heading('Previous / next article', 'h3'),
  sectionIntro("Both directions set, then only one with the article's own title."),
  block('PostNavigationBlock', {
    previous: { post: relatedPostId, title: 'A custom title for the previous article' },
    next: { post: relatedPostId, title: null },
  }),
  block('PostNavigationBlock', {
    previous: { post: null, title: null },
    next: { post: relatedPostId, title: null },
  }),
]

const blocks = (imageId: string | undefined): LexicalNode[] => [
  heading('Blocks', 'h2'),
  sectionIntro('Every block the post editor offers.'),
  heading('Highlight box', 'h3'),
  highlightBox(
    [
      list(
        [
          'One title above the box, set in the block, not in its rich text.',
          'A list reads compact inside the box.',
          'The box spans the whole article column.',
        ],
        'bullet',
      ),
    ],
    'Key Takeaways',
  ),
  paragraph('Without a title, the box holds its own rich text alone:'),
  highlightBox([
    heading('Inside a highlight box', 'h3'),
    paragraph([
      text('It holds its own rich text: '),
      text('formatting', IS_BOLD),
      text(', '),
      text('inline code', IS_CODE),
      text(' and '),
      link('links', LINKS[2].url),
      text('.'),
    ]),
    list(['Lists', 'work', 'too'], 'check'),
    quote('And so do quotes.'),
  ]),
  heading('Feature cards', 'h3'),
  // a block holds at most six cards; a card's link is required by its fields
  featureCards('Thirds and halves', [
    {
      size: 'third',
      color: FEATURE_CARD_COLORS[0],
      title: 'One third',
      text: 'With a title, text and a link.',
      link: LINKS[0],
    },
    {
      size: 'third',
      color: FEATURE_CARD_COLORS[1],
      title: 'One third\nwith a line break',
      text: 'The title keeps its line breaks.',
      link: LINKS[1],
    },
    { size: 'third', color: FEATURE_CARD_COLORS[2], title: 'Title only', link: LINKS[2] },
    {
      size: 'half',
      color: FEATURE_CARD_COLORS[3],
      title: 'Half',
      text: 'A linked card is clickable as a whole.',
      link: LINKS[0],
    },
    {
      size: 'half',
      color: FEATURE_CARD_COLORS[4],
      title: 'Half with an image',
      text: 'The image bleeds off the bottom-right corner.',
      link: LINKS[1],
      ...(imageId && { image: imageId }),
    },
  ]),
  featureCards('Two thirds and full width', [
    {
      size: 'twoThirds',
      color: FEATURE_CARD_COLORS[5],
      title: 'Two thirds',
      text: 'Pairs with a third.',
      link: LINKS[2],
    },
    { size: 'third', color: FEATURE_CARD_COLORS[6], title: 'One third', link: LINKS[0] },
    {
      size: 'full',
      color: FEATURE_CARD_COLORS[7],
      title: 'Full width',
      text: 'Spans the whole row.',
      link: LINKS[1],
    },
  ]),
  heading('Feature card colors', 'h3'),
  ...chunk(FEATURE_CARD_COLORS, 6).map((colors) =>
    featureCards(
      undefined,
      colors.map((color) => ({ size: 'third' as const, color, title: color, link: LINKS[0] })),
    ),
  ),
  heading('Link group', 'h3'),
  linkGroup([...LINKS]),
]

/**
 * The Kitchen Sink post: one reference document showing every text format, alignment, heading,
 * list, quote, code block, table, image and video layout, relationship and block the post editor offers,
 * each under a heading naming it.
 */
export const kitchenSinkContent = ({
  imageId,
  video,
  relatedPostId,
}: KitchenSinkContext): LexicalNode[] => [
  paragraph([
    text(
      'This post shows every styling a post can use, so a change to the typography or a block can be checked in one place. It is created by the post seed and rebuilt by ',
    ),
    text('bun run seed:posts', IS_CODE),
    text('.'),
  ]),
  ...textFormats(),
  ...links(relatedPostId),
  ...headings(),
  ...alignment(),
  ...lists(),
  ...articleFlow(),
  ...quotes(),
  ...code(),
  ...tables(),
  ...(imageId ? media(imageId) : []),
  ...(video ? videos(video) : []),
  ...(relatedPostId ? relationships(relatedPostId) : []),
  ...blocks(imageId),
  ...(relatedPostId ? postNavigation(relatedPostId) : []),
  heading('Horizontal rule', 'h2'),
  paragraph('Above the rule.'),
  horizontalRule(),
  paragraph('Below the rule.'),
]

/** Sidebar blocks of the Kitchen Sink: a Links block and, when one exists, a shared menu. */
export const kitchenSinkSidebar = (menuId: string | undefined): SidebarBlockData[] => [
  {
    blockType: 'SidebarLinksBlock' as const,
    title: 'Links',
    links: LINKS.map(({ label, url }) => customLinkEntry(label, url)),
  },
  ...(menuId ? [{ blockType: 'SidebarNavMenuBlock' as const, menu: menuId }] : []),
]
