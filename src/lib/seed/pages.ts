import type { Payload } from 'payload'

import { isString } from 'lodash-es'

import { FEATURE_CARD_COLORS } from '@/blocks/FeatureCardsBlock'
import { SHADER_PRESET_META } from '@/components/HeroMedia/shaderPresetMeta'
import { clearReferences } from '@/lib/references'
import type { Random } from '@/lib/seed/lexical'
import {
  chance,
  codeBlock,
  createRandom,
  heading,
  link,
  list,
  paragraph,
  pick,
  pickSome,
  quote,
  root,
  text,
} from '@/lib/seed/lexical'
import { CollectionSlug } from '@/types/collections'
import type { Page } from '@/types/payload'

export type SeedProgress = {
  step: string
  current: number
  total: number
}

/** Filename/slug prefix for every document this module creates. */
const SEED_PREFIX = 'seeded-dummy'

const PAGE_TITLES = [
  'About Our Process',
  'Getting Started',
  'Frequently Asked Questions',
  'Our Team',
  'Pricing',
  'Case Studies',
  'Terms of Service',
  'Privacy Policy',
  'Contact Us',
  'Careers',
  'Press Kit',
  'Community Guidelines',
] as const

const pageTitleFor = (index: number): string => {
  const base = PAGE_TITLES[(index - 1) % PAGE_TITLES.length]
  const cycle = Math.floor((index - 1) / PAGE_TITLES.length)

  return cycle === 0 ? base : `${base} ${cycle + 1}`
}

const SECTION_HEADINGS = [
  'Why this matters',
  'Getting the details right',
  'Common pitfalls',
  'How it works',
  'What to expect',
  'Frequently asked questions',
] as const

const BODY_PARAGRAPHS = [
  'This section exists to give readers the context they need before the specifics below make sense.',
  'Start from the constraint that actually binds. Everything downstream gets simpler once that is named explicitly.',
  'The short version: most of the value comes from doing the basics consistently, not from the exceptions.',
  'Every team eventually settles on an approach here — this is ours, and the reasoning behind it.',
] as const

const TAKEAWAY_ITEMS = [
  'Keep the process documented, not tribal knowledge',
  'Review this regularly, not just when something breaks',
  'Ask early if something here is unclear',
  'Update this page when the process changes',
  'Link back here instead of re-explaining it elsewhere',
] as const

const QUOTES = [
  'Clear documentation is a feature, not an afterthought.',
  'The best process is the one people actually follow.',
] as const

const LINKS = [
  {
    label: 'our documentation',
    url: 'https://example.com/docs',
  },
  {
    label: 'the support center',
    url: 'https://example.com/support',
  },
  {
    label: 'our status page',
    url: 'https://example.com/status',
  },
] as const

const CODE_SNIPPETS: {
  code: string
  language: 'typescript' | 'javascript' | 'css'
}[] = [
  {
    language: 'typescript',
    code: `export const config = {\n  retries: 3,\n  timeoutMs: 5000,\n} as const`,
  },
  {
    language: 'javascript',
    code: `const formatDate = (date) =>\n  new Intl.DateTimeFormat('en-US').format(date)`,
  },
  {
    language: 'css',
    code: `.card {\n  border-radius: 0.5rem;\n  padding: 1rem;\n}`,
  },
]

/** One `RichTextBlock` with 2-3 paragraphs and, sometimes, a heading/list/quote. */
const richTextBlock = (random: Random) => {
  // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- dev-only fixtures: generic Lexical nodes and blocks
  const nodes: Record<string, unknown>[] = []

  if (chance(random, 0.5)) {
    nodes.push(heading(pick(random, SECTION_HEADINGS)))
  }

  nodes.push(paragraph(pick(random, BODY_PARAGRAPHS)))
  nodes.push(paragraph(pick(random, BODY_PARAGRAPHS)))

  if (chance(random, 0.4)) {
    const linkTarget = pick(random, LINKS)
    nodes.push(
      paragraph([text('For more detail, see '), link(linkTarget.label, linkTarget.url), text('.')]),
    )
  }

  if (chance(random, 0.5)) {
    nodes.push(
      list(
        pickSome(random, TAKEAWAY_ITEMS, 2 + Math.floor(random() * 2)),
        pick(random, ['bullet', 'number'] as const),
      ),
    )
  }

  if (chance(random, 0.3)) {
    nodes.push(quote(pick(random, QUOTES)))
  }

  return {
    blockType: 'RichTextBlock',
    content: root(nodes),
  }
}

/**
 * One `RichTextBlock` holding a Lexical `TwoColumnContentBlock` with a short
 * paragraph in each column — columns only exist inside the editor.
 */
const twoColumnBlock = (random: Random) => ({
  blockType: 'RichTextBlock',
  content: root([
    {
      type: 'block',
      version: 2,
      format: '',
      fields: {
        blockType: 'TwoColumnContentBlock',
        blockName: '',
        contentLeft: root([paragraph(pick(random, BODY_PARAGRAPHS))]),
        contentRight: root([paragraph(pick(random, BODY_PARAGRAPHS))]),
      },
    },
  ]),
})

/** One `CodeBlock` from the snippet pool. */
const codeContentBlock = (random: Random) => {
  const snippet = pick(random, CODE_SNIPPETS)

  return {
    blockType: 'CodeBlock',
    code: snippet.code,
    language: snippet.language,
  }
}

const customLinks = (random: Random) =>
  pickSome(random, LINKS, 2 + Math.floor(random() * 2)).map((entry) => ({
    link: {
      linkType: 'custom' as const,
      newTab: true,
      text: entry.label,
      url: entry.url,
      doc: null,
    },
  }))

/** A rich-text `LinkGroupBlock` node: link groups are offered inside rich text, not as sections. */
const linkGroupNode = (random: Random) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: {
    blockType: 'LinkGroupBlock',
    blockName: '',
    links: customLinks(random),
  },
})

const highlightBoxContent = (random: Random) =>
  root([paragraph(pick(random, QUOTES)), paragraph(pick(random, BODY_PARAGRAPHS))])

/** A rich-text `HighlightBoxBlock` node. */
const highlightBoxNode = (random: Random) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: {
    blockType: 'HighlightBoxBlock',
    blockName: '',
    content: highlightBoxContent(random),
  },
})

const highlightBoxBlock = (random: Random) => ({
  blockType: 'HighlightBoxBlock',
  content: highlightBoxContent(random),
})

const FEATURE_CARD_SIZES = [
  ['third', 'third', 'third'],
  ['half', 'half'],
  ['twoThirds', 'third'],
] as const

const featureCardsBlock = (random: Random) => ({
  blockType: 'FeatureCardsBlock',
  heading: pick(random, SECTION_HEADINGS),
  cards: pick(random, FEATURE_CARD_SIZES).map((size) => {
    const target = pick(random, LINKS)

    return {
      size,
      color: pick(random, FEATURE_CARD_COLORS),
      title: pick(random, TAKEAWAY_ITEMS),
      text: pick(random, BODY_PARAGRAPHS),
      link: {
        linkType: 'custom' as const,
        newTab: true,
        text: target.label,
        url: target.url,
        doc: null,
      },
    }
  }),
})

const trendingPostsBlock = (random: Random) => ({
  blockType: 'TrendingBlogPostsBlock',
  heading: {
    en: 'Trending posts',
    de: 'Beliebte Beiträge',
  },
  postCount: 2 + Math.floor(random() * 3),
})

/**
 * Sections for a `sections` page: a `RichTextBlock` first, then 1-3 of the other blocks a
 * `sections` page offers (`PAGE_BLOCK_SLUGS`, résumé blocks aside: they belong to the résumé page).
 */
const pageBlocks = (seed: string): Page['sections'] => {
  const random = createRandom(seed)

  const builders = [
    twoColumnBlock,
    codeContentBlock,
    highlightBoxBlock,
    featureCardsBlock,
    trendingPostsBlock,
  ]

  const extraCount = 1 + Math.floor(random() * 3)

  // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- dev-only fixtures: generic Lexical nodes and blocks
  const blocks: Record<string, unknown>[] = [
    richTextBlock(random),
    ...pickSome(random, builders, extraCount).map((build) => build(random)),
  ]

  // SAFETY: each builder above produces the shape of its block's generated type
  // oxlint-disable-next-line anti-slop/no-chained-type-assertions -- dev-only fixtures built from untyped literals (string blockType, generic Lexical nodes); no single block type overlaps the union
  return blocks as unknown as Page['sections']
}

/** The article body of a `richText` page, with the blocks its editor offers inline. */
const pageRichText = (seed: string): Page['richText'] => {
  const random = createRandom(seed)

  // oxlint-disable-next-line anti-slop/no-unsafe-dictionary-type -- dev-only fixtures: generic Lexical nodes and blocks
  const nodes: Record<string, unknown>[] = [
    paragraph(pick(random, BODY_PARAGRAPHS)),
    heading(pick(random, SECTION_HEADINGS)),
    paragraph(pick(random, BODY_PARAGRAPHS)),
    highlightBoxNode(random),
    heading(pick(random, SECTION_HEADINGS)),
    list(pickSome(random, TAKEAWAY_ITEMS, 3), 'bullet'),
    codeBlock(pick(random, CODE_SNIPPETS).code, pick(random, CODE_SNIPPETS).language),
    paragraph(pick(random, BODY_PARAGRAPHS)),
    linkGroupNode(random),
  ]

  // SAFETY: the node builders produce Lexical's serialized shape
  return root(nodes) as Page['richText']
}

/**
 * Downloads a placeholder image and creates it in `MediaImages`, tagged
 * `seeded-dummy` so `cleanPages` can find and remove it. Reuses
 * `scripts/seed-blog.ts`'s `picsum.photos` approach.
 */
const createSeedImage = async (payload: Payload, index: number): Promise<string> => {
  const filename = `${SEED_PREFIX}-page-${index}.jpg`
  const source = `https://picsum.photos/seed/${SEED_PREFIX}-page-${index}/1600/900`

  const response = await fetch(source)

  if (!response.ok) throw new Error(`Failed to download placeholder image: HTTP ${response.status}`)

  const data = Buffer.from(await response.arrayBuffer())

  const created = await payload.create({
    collection: CollectionSlug.MediaImages,
    context: {
      skipRevalidate: true,
      skipGenerateAlt: true,
    },
    data: {
      alt: `Placeholder image for seeded page ${index}`,
      generatorFlags: ['seeded-dummy'],
    },
    file: {
      name: filename,
      data,
      mimetype: 'image/jpeg',
      size: data.byteLength,
    },
  })

  return String(created.id)
}

/**
 * Creates `count` published fixture Pages, each with a hero image or shader and a title from
 * the shared title pool, alternating the layouts: `sections` pages get a RichText block and 1-3
 * other section blocks, `richText` pages an article body with inline blocks and sidebar links.
 * All are tagged `generatorFlags: ['seeded-dummy']`.
 *
 * Idempotent by slug: a page whose slug already exists is skipped, not
 * duplicated, matching `scripts/seed-blog.ts`'s convention. Re-running with
 * a larger `count` than a previous run tops up to that count rather than
 * creating `count` new pages every time.
 */
export const seedPages = async (
  payload: Payload,
  count: number,
  onProgress?: (progress: SeedProgress) => void,
): Promise<{
  created: number
}> => {
  let created = 0

  for (let index = 1; index <= count; index += 1) {
    const slug = `${SEED_PREFIX}-page-${index}`

    onProgress?.({
      step: `Checking ${slug}`,
      current: index,
      total: count,
    })

    const { docs: existing } = await payload.find({
      collection: CollectionSlug.Pages,
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
      pagination: false,
      trash: true,
    })

    if (existing.length > 0) {
      continue
    }

    const random = createRandom(slug)
    const useShader = chance(random, 0.25)
    // both layouts, alternating, so a small seed run already covers each
    const layout: Page['layout'] = index % 2 === 0 ? 'richText' : 'sections'

    let slides: NonNullable<Page['hero']>['slides']

    if (useShader) {
      slides = [
        {
          slideType: 'shader',
          shader: pick(random, SHADER_PRESET_META).key,
        },
      ]
    } else {
      onProgress?.({
        step: `Creating hero image for ${slug}`,
        current: index,
        total: count,
      })

      const imageId = await createSeedImage(payload, index)

      slides = [
        {
          slideType: 'image',
          media: {
            relationTo: 'images',
            value: imageId,
          },
        },
      ]
    }

    onProgress?.({
      step: `Creating ${slug}`,
      current: index,
      total: count,
    })

    await payload.create({
      collection: CollectionSlug.Pages,
      context: {
        skipRevalidate: true,
      },
      data: {
        title: pageTitleFor(index),
        protected: false,
        slug,
        layout,
        generatorFlags: ['seeded-dummy'],
        _status: 'published',
        hero: {
          contentType: 'title',
          slides,
        },
        // only the field the layout renders is filled
        sections: layout === 'sections' ? pageBlocks(slug) : undefined,
        richText: layout === 'richText' ? pageRichText(slug) : undefined,
        sidebar:
          layout === 'richText'
            ? [{ blockType: 'SidebarLinksBlock', title: 'Links', links: customLinks(random) }]
            : undefined,
      },
      draft: false,
    })

    created += 1
  }

  return {
    created,
  }
}

/**
 * Deletes every `Pages` document tagged `seeded-dummy`, then deletes the
 * `images`-collection media those pages referenced in their hero — but only
 * if that media document itself still carries the `seeded-dummy` flag at
 * delete time. A seeded page's hero could in principle be manually edited
 * in the Payload admin UI to point at a real, hand-uploaded image, so each
 * referenced media id is re-verified with a live `find` before deletion;
 * media that no longer (or never did) carry the flag is left untouched.
 */
export const cleanPages = async (
  payload: Payload,
  onProgress?: (progress: SeedProgress) => void,
): Promise<{
  deleted: number
  deletedMedia: number
}> => {
  const { docs: pages } = await payload.find({
    collection: CollectionSlug.Pages,
    where: {
      generatorFlags: {
        in: ['seeded-dummy'],
      },
    },
    limit: 0,
    pagination: false,
    trash: true,
  })

  const mediaIds = new Set<string>()

  for (const page of pages) {
    for (const slide of page.hero?.slides ?? []) {
      if (slide.media?.relationTo === 'images') {
        const { value } = slide.media
        mediaIds.add(isString(value) ? value : String(value.id))
      }
    }
  }

  let deleted = 0

  for (const [index, page] of pages.entries()) {
    onProgress?.({
      step: `Deleting ${page.slug}`,
      current: index + 1,
      total: pages.length,
    })

    await payload.delete({
      collection: CollectionSlug.Pages,
      id: page.id,
      context: {
        skipRevalidate: true,
      },
      trash: true,
    })
    // the delete only queues the sync that drops these rows; the guard of the media and
    // topics deleted next must not still count this document
    await clearReferences({
      payload,
      sourceCollection: CollectionSlug.Pages,
      sourceId: String(page.id),
    })
    deleted += 1
  }

  let deletedMedia = 0

  for (const mediaId of mediaIds) {
    const { docs: seededMedia } = await payload.find({
      collection: CollectionSlug.MediaImages,
      where: {
        and: [
          {
            id: {
              equals: mediaId,
            },
          },
          {
            generatorFlags: {
              in: ['seeded-dummy'],
            },
          },
        ],
      },
      limit: 1,
      pagination: false,
    })

    if (seededMedia.length === 0) {
      continue
    }

    await payload.delete({
      collection: CollectionSlug.MediaImages,
      id: mediaId,
      context: {
        skipRevalidate: true,
      },
    })
    deletedMedia += 1
  }

  return {
    deleted,
    deletedMedia,
  }
}
