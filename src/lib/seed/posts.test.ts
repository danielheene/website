import type { Payload } from 'payload'

import { beforeEach, describe, expect, it, vi } from 'vitest'

import { FEATURE_CARD_COLORS } from '@/blocks/FeatureCardsBlock'
import { RICHTEXT_BLOCK_SLUGS, SIDEBAR_BLOCK_SLUGS } from '@/blocks/slugs'

import { cleanPosts, seedPosts } from './posts'

const find = vi.fn()
const create = vi.fn()
const update = vi.fn()
const deleteFn = vi.fn()

const makePayload = (): Payload =>
  ({
    find,
    create,
    update,
    delete: deleteFn,
    logger: {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    },
  }) as unknown as Payload

// createSeedImage() downloads a real placeholder from picsum.photos — this
// stubs that fetch so media-backed posts don't make real network calls,
// which is slow and flaky (timeouts, rate limiting) especially in CI.
const fetchMock = vi.fn<(url: string) => Promise<Response>>()

vi.mock('@/lib/RedisHandler', () => ({
  get: vi.fn(async () => null),
  set: vi.fn(async () => undefined),
}))

beforeEach(() => {
  vi.unstubAllEnvs()
  // without a key the posts are seeded without videos; the video tests set one
  vi.stubEnv('PIXABAY_API_KEY', '')
  find.mockReset()
  create.mockReset()
  update.mockReset()
  deleteFn.mockReset()
  fetchMock.mockReset()
  fetchMock.mockImplementation(async () => new Response(new Uint8Array([1, 2, 3])))
  vi.stubGlobal('fetch', fetchMock)
})

describe('seedPosts', () => {
  it('creates the requested number of posts, each tagged and with a hero slide', async () => {
    find.mockResolvedValue({
      docs: [],
    })
    const heroes: unknown[] = []
    create.mockImplementation(async ({ collection, data }) => {
      if (collection === 'images') {
        return {
          id: 'image-1',
        }
      }

      if (collection === 'topics') {
        return {
          id: 'topic-1',
        }
      }

      expect(data.generatorFlags).toEqual(['seeded-dummy'])
      heroes.push(data.hero)

      return {
        id: 'post-1',
      }
    })

    const result = await seedPosts(makePayload(), 2)

    expect(result.created).toBe(2)

    for (const hero of heroes) {
      const [slide] = (
        hero as {
          slides: {
            slideType: string
          }[]
        }
      ).slides

      expect(['image', 'shader']).toContain(slide.slideType)

      if (slide.slideType === 'image') {
        expect(slide).toEqual({
          slideType: 'image',
          media: {
            relationTo: 'images',
            value: 'image-1',
          },
        })
      } else {
        expect(slide).toEqual({
          slideType: 'shader',
          shader: expect.any(String),
        })
      }
    }
  })

  it('gives a shader-backed hero the correct slides shape and skips image creation for it, while lexicalArticle still receives an empty imageIds', async () => {
    find.mockResolvedValue({
      docs: [],
    })
    const heroSlides: unknown[][] = []
    create.mockImplementation(async ({ collection, data }) => {
      if (collection === 'images') {
        return {
          id: 'image-1',
        }
      }

      if (collection === 'topics') {
        return {
          id: 'topic-1',
        }
      }

      heroSlides.push(data.hero.slides)

      return {
        id: 'post-1',
      }
    })

    // A larger batch makes it overwhelmingly likely (with chance(random,
    // 0.25) seeded per-slug) that at least one post lands on the shader
    // branch, without mocking the randomness source directly.
    await seedPosts(makePayload(), 20)

    const shaderSlides = heroSlides.filter(
      ([slide]) =>
        (
          slide as {
            slideType: string
          }
        ).slideType === 'shader',
    )

    const imageSlides = heroSlides.filter(
      ([slide]) =>
        (
          slide as {
            slideType: string
          }
        ).slideType === 'image',
    )

    expect(shaderSlides.length).toBeGreaterThan(0)
    expect(imageSlides.length).toBeGreaterThan(0)

    for (const slides of shaderSlides) {
      expect(slides).toEqual([
        {
          slideType: 'shader',
          shader: expect.any(String),
        },
      ])
    }

    for (const slides of imageSlides) {
      expect(slides).toEqual([
        {
          slideType: 'image',
          media: {
            relationTo: 'images',
            value: 'image-1',
          },
        },
      ])
    }

    // Image creation is skipped entirely for shader-backed posts.
    const imageCreates = create.mock.calls.filter(([args]) => args.collection === 'images')
    expect(imageCreates).toHaveLength(imageSlides.length)
  })

  it('skips a slug that already exists instead of creating a duplicate', async () => {
    find.mockImplementation(async ({ collection, where }) => {
      if (collection === 'posts' && where?.slug?.equals) {
        return {
          docs: [
            {
              id: 'existing',
            },
          ],
        }
      }

      return {
        docs: [],
      }
    })
    create.mockResolvedValue({
      id: 'created',
    })

    const result = await seedPosts(makePayload(), 1)

    expect(result.created).toBe(0)
    expect(create).not.toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
      }),
    )
  })

  it('reuses existing seeded topics before creating new ones', async () => {
    find.mockImplementation(async ({ collection, where }) => {
      if (collection === 'topics' && where?.generatorFlags) {
        return {
          docs: [
            {
              id: 'existing-topic-1',
            },
            {
              id: 'existing-topic-2',
            },
          ],
        }
      }

      return {
        docs: [],
      }
    })
    create.mockImplementation(async ({ collection }) => ({
      id: collection === 'images' ? 'image-1' : 'post-1',
    }))

    await seedPosts(makePayload(), 1)

    // enough seeded topics already existed — no new topic should be created
    expect(create).not.toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'topics',
      }),
    )
  })

  it('tops up to the full requested topic count even when seedTopics skips already-existing pool slots (partial shortfall)', async () => {
    // Simulates the real seedTopics skip-by-slug behavior: one seeded topic
    // ("TypeScript", the pool's first slot) already exists. A post that
    // needs 2 topics should still end up with 2 topic ids related, even
    // though a naive `seedTopics(payload, count - existing.length)` call
    // would only ask for 1 more and that 1 slot (pool index 1, "TypeScript")
    // is the one that's already taken — producing 0 new topics and only 1
    // total, not the requested 2.
    const existingTopics = [
      {
        id: 'existing-topic-typescript',
        slug: 'seeded-dummy-topic-typescript',
      },
    ]

    let nextTopicId = 1

    find.mockImplementation(async ({ collection, where }) => {
      if (collection === 'topics') {
        if (where?.slug?.equals) {
          return {
            docs: existingTopics.filter((topic) => topic.slug === where.slug.equals),
          }
        }

        if (where?.generatorFlags) {
          return {
            docs: existingTopics,
          }
        }
      }

      return {
        docs: [],
      }
    })

    const postTopicCounts: number[] = []

    create.mockImplementation(async ({ collection, data }) => {
      if (collection === 'images') {
        return {
          id: 'image-1',
        }
      }

      if (collection === 'topics') {
        const id = `created-topic-${nextTopicId}`
        nextTopicId += 1
        existingTopics.push({
          id,
          slug: data.slug,
        })

        return {
          id,
        }
      }

      if (data.slug !== 'kitchen-sink') postTopicCounts.push(data.topics.length)

      return {
        id: 'post-1',
      }
    })

    // 3 posts: indexes 1 and 2 need 1 topic each, index 3 needs 2
    // (topicCount = 1 + (index % 3 === 0 ? 1 : 0)) — the third post is the
    // one that must top up beyond the single pre-existing topic.
    await seedPosts(makePayload(), 3)

    expect(postTopicCounts).toEqual([1, 1, 2])
  })

  it('rotates through the resolved topic pool so posts do not all get the same topic', async () => {
    const poolIds = ['topic-a', 'topic-b', 'topic-c', 'topic-d']

    find.mockImplementation(async ({ collection, where }) => {
      if (collection === 'topics' && where?.generatorFlags) {
        return {
          docs: poolIds.map((id) => ({
            id,
          })),
        }
      }

      return {
        docs: [],
      }
    })

    const perPostTopicIds: string[][] = []

    create.mockImplementation(async ({ collection, data }) => {
      if (collection === 'images') {
        return {
          id: 'image-1',
        }
      }

      if (collection === 'topics') {
        return {
          id: 'topic-extra',
        }
      }

      perPostTopicIds.push(data.topics.map((entry: { value: string }) => entry.value))

      return {
        id: 'post-1',
      }
    })

    await seedPosts(makePayload(), 4)

    // Every post should have gotten at least one topic, and the leading
    // topic must vary across posts rather than always being the pool's first.
    const leadTopics = perPostTopicIds.map((ids) => ids[0])
    expect(new Set(leadTopics).size).toBeGreaterThan(1)

    for (const ids of perPostTopicIds) {
      for (const id of ids) {
        expect(poolIds).toContain(id)
      }
    }
  })

  it('resolves the topic pool once per run, not once per post', async () => {
    // A full 6-topic pool already exists, so resolveTopicIds' shortfall/
    // top-up loop never triggers and the pool lookup fires exactly once.
    const poolIds = [
      'existing-topic-1',
      'existing-topic-2',
      'existing-topic-3',
      'existing-topic-4',
      'existing-topic-5',
      'existing-topic-6',
    ]

    find.mockImplementation(async ({ collection, where }) => {
      if (collection === 'topics' && where?.generatorFlags) {
        return {
          docs: poolIds.map((id) => ({
            id,
          })),
        }
      }

      return {
        docs: [],
      }
    })
    create.mockImplementation(async ({ collection }) => ({
      id: collection === 'images' ? 'image-1' : 'post-1',
    }))

    await seedPosts(makePayload(), 5)

    const topicPoolLookups = find.mock.calls.filter(
      ([args]) => args.collection === 'topics' && args.where?.generatorFlags,
    )

    expect(topicPoolLookups).toHaveLength(1)
  })

  it('relates each post to 1-2 topic ids', async () => {
    find.mockImplementation(async ({ collection, where }) => {
      if (collection === 'topics' && where?.generatorFlags) {
        return {
          docs: [
            {
              id: 'existing-topic-1',
            },
            {
              id: 'existing-topic-2',
            },
          ],
        }
      }

      return {
        docs: [],
      }
    })
    create.mockImplementation(async ({ collection, data }) => {
      if (collection === 'images') {
        return {
          id: 'image-1',
        }
      }

      expect(data.topics.length).toBeGreaterThanOrEqual(1)
      expect(data.topics.length).toBeLessThanOrEqual(2)

      for (const entry of data.topics) {
        expect(entry.relationTo).toBe('topics')
      }

      return {
        id: 'post-1',
      }
    })

    await seedPosts(makePayload(), 1)
  })
})

describe('cleanPosts', () => {
  it('deletes every seeded-dummy post and only the seeded-dummy media it referenced', async () => {
    find.mockImplementation(async ({ collection }) => {
      if (collection === 'posts') {
        return {
          docs: [
            {
              id: 'post-1',
              hero: {
                slides: [
                  {
                    slideType: 'image',
                    media: {
                      relationTo: 'images',
                      value: 'image-1',
                    },
                  },
                ],
              },
            },
          ],
        }
      }

      if (collection === 'images') {
        return {
          docs: [
            {
              id: 'image-1',
              generatorFlags: ['seeded-dummy'],
            },
          ],
        }
      }

      return {
        docs: [],
      }
    })

    const result = await cleanPosts(makePayload())

    expect(result.deleted).toBe(1)
    expect(result.deletedMedia).toBe(1)
    expect(deleteFn).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
        id: 'post-1',
      }),
    )
    expect(deleteFn).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'images',
        id: 'image-1',
      }),
    )
  })

  it('does not delete media that a seeded post referenced but which no longer carries the seeded-dummy flag', async () => {
    find.mockImplementation(async ({ collection }) => {
      if (collection === 'posts') {
        return {
          docs: [
            {
              id: 'post-1',
              hero: {
                slides: [
                  {
                    slideType: 'image',
                    media: {
                      relationTo: 'images',
                      value: 'image-1',
                    },
                  },
                ],
              },
            },
          ],
        }
      }

      if (collection === 'images') {
        return {
          docs: [],
        }
      }

      return {
        docs: [],
      }
    })

    const result = await cleanPosts(makePayload())

    expect(result.deleted).toBe(1)
    expect(result.deletedMedia).toBe(0)
  })

  it('does not touch BlogTopics', async () => {
    find.mockImplementation(async ({ collection }) => {
      if (collection === 'posts') {
        return {
          docs: [
            {
              id: 'post-1',
              hero: null,
            },
          ],
        }
      }

      return {
        docs: [],
      }
    })

    await cleanPosts(makePayload())

    expect(find).not.toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'topics',
      }),
    )
    expect(deleteFn).not.toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'topics',
      }),
    )
  })
})

type Node = {
  type?: string
  tag?: string
  format?: number | string
  indent?: number
  listType?: string
  relationTo?: string
  value?: unknown
  fields?: { blockType?: string; linkType?: string; display?: string; size?: string } | null
  children?: Node[]
}

/** Every node of a Lexical tree, depth first. */
const walk = (nodes: Node[] = []): Node[] => nodes.flatMap((node) => [node, ...walk(node.children)])

/** Answers the lookups `seedPosts` makes: one sidebar menu, one seeded post, no Kitchen Sink yet. */
const findWith =
  ({ kitchenSink }: { kitchenSink?: unknown } = {}) =>
  async ({ collection, where }: { collection: string; where?: Record<string, unknown> }) => {
    if (collection === 'nav-menus') return { docs: [{ id: 'menu-1' }] }

    if (collection === 'posts' && JSON.stringify(where).includes('kitchen-sink')) {
      const isSlugLookup = JSON.stringify(where).includes('"equals":"kitchen-sink"')

      if (isSlugLookup) return { docs: kitchenSink ? [kitchenSink] : [] }

      return { docs: [{ id: 'post-a' }] }
    }

    return { docs: [] }
  }

const createdPosts = () =>
  create.mock.calls
    .map(([args]) => args)
    .filter(({ collection }) => collection === 'posts')
    .map(({ data }) => data)

describe('Kitchen Sink', () => {
  beforeEach(() => {
    create.mockImplementation(async ({ collection }) => ({
      id: collection === 'images' ? 'image-1' : 'created',
    }))
  })

  it('is created with every format, block and sidebar block the post editor offers', async () => {
    find.mockImplementation(findWith())

    const result = await seedPosts(makePayload(), 0)

    expect(result.kitchenSink).toBe('created')

    const [post] = createdPosts()

    expect(post).toMatchObject({
      title: 'Kitchen Sink',
      slug: 'kitchen-sink',
      _status: 'published',
    })

    const nodes = walk(post.content.root.children)
    const types = new Set(nodes.map(({ type }) => type))
    const formats = nodes.filter(({ type }) => type === 'text').map(({ format }) => Number(format))
    const blockTypes = new Set(nodes.map(({ fields }) => fields?.blockType).filter(Boolean))

    for (const type of [
      'paragraph',
      'heading',
      'list',
      'quote',
      'link',
      'icon',
      'linebreak',
      'table',
      'upload',
      'relationship',
      'horizontalrule',
    ]) {
      expect(types, type).toContain(type)
    }

    // bold, italic, strikethrough, underline, code, subscript, superscript
    for (let bit = 0; bit < 7; bit += 1) {
      expect(formats.some((format) => format & (1 << bit))).toBe(true)
    }

    expect(new Set(nodes.filter(({ type }) => type === 'heading').map(({ tag }) => tag))).toEqual(
      new Set(['h2', 'h3', 'h4']),
    )
    expect(new Set(nodes.map(({ listType }) => listType).filter(Boolean))).toEqual(
      new Set(['bullet', 'number', 'check']),
    )

    for (const format of ['left', 'center', 'right', 'justify']) {
      expect(nodes.some((node) => node.type === 'paragraph' && node.format === format)).toBe(true)
    }

    expect(nodes.some(({ indent }) => (indent ?? 0) >= 3)).toBe(true)
    expect(new Set(nodes.map(({ fields }) => fields?.linkType).filter(Boolean))).toEqual(
      new Set(['custom', 'internal']),
    )

    const uploads = nodes.filter(({ type }) => type === 'upload')
    expect(new Set(uploads.map(({ fields }) => fields?.size))).toEqual(
      new Set(['1/1', '2/3', '1/2', '1/3', '1/4']),
    )
    expect(new Set(uploads.map(({ fields }) => fields?.display))).toEqual(
      new Set(['block', 'inline']),
    )

    // a block added to the post editor fails here until the Kitchen Sink shows it
    expect(blockTypes).toEqual(new Set(RICHTEXT_BLOCK_SLUGS))

    const colors = nodes
      .filter(({ fields }) => fields?.blockType === 'FeatureCardsBlock')
      .flatMap(({ fields }) => (fields as { cards: { color: string }[] }).cards)
      .map(({ color }) => color)
    expect(new Set(colors)).toEqual(new Set(FEATURE_CARD_COLORS))

    // the block's limits: at most six cards, each with a link
    for (const { fields } of nodes.filter(
      ({ fields }) => fields?.blockType === 'FeatureCardsBlock',
    )) {
      const { cards } = fields as { cards: { link?: unknown }[] }
      expect(cards.length).toBeLessThanOrEqual(6)
      expect(cards.every(({ link }) => link)).toBe(true)
    }

    expect(new Set(post.sidebar.map(({ blockType }: { blockType: string }) => blockType))).toEqual(
      new Set(SIDEBAR_BLOCK_SLUGS),
    )
  })

  it('rebuilds the content of an existing seeded Kitchen Sink', async () => {
    find.mockImplementation(
      findWith({
        kitchenSink: {
          id: 'kitchen-sink-id',
          generatorFlags: ['seeded-dummy'],
          hero: { slides: [{ media: { relationTo: 'images', value: 'image-9' } }] },
        },
      }),
    )

    const result = await seedPosts(makePayload(), 0)

    expect(result.kitchenSink).toBe('updated')
    expect(createdPosts()).toHaveLength(0)
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'posts', id: 'kitchen-sink-id' }),
    )

    const [{ data }] = update.mock.calls[0]
    const uploads = walk(data.content.root.children).filter(({ type }) => type === 'upload')
    expect(uploads.length).toBeGreaterThan(0)
    expect(uploads.every((node) => (node as { value?: string }).value === 'image-9')).toBe(true)
  })

  it('leaves a Kitchen Sink alone that someone wrote by hand', async () => {
    find.mockImplementation(findWith({ kitchenSink: { id: 'handwritten', generatorFlags: [] } }))

    const result = await seedPosts(makePayload(), 0)

    expect(result.kitchenSink).toBe('skipped')
    expect(update).not.toHaveBeenCalled()
    expect(createdPosts()).toHaveLength(0)
  })
})

describe('seeded post content', () => {
  it('spreads every kind of content element across the seeded posts', async () => {
    find.mockImplementation(findWith())
    create.mockImplementation(async ({ collection }) => ({
      id: collection === 'images' ? 'image-1' : 'created',
    }))

    await seedPosts(makePayload(), 20)

    const posts = createdPosts().filter(({ slug }) => slug !== 'kitchen-sink')
    const nodes = posts.flatMap((post) => walk(post.content.root.children))
    const types = new Set(nodes.map(({ type }) => type))
    const blockTypes = new Set(nodes.map(({ fields }) => fields?.blockType).filter(Boolean))

    for (const type of ['table', 'upload', 'relationship', 'icon', 'quote', 'horizontalrule']) {
      expect(types, type).toContain(type)
    }

    expect(blockTypes).toEqual(new Set(RICHTEXT_BLOCK_SLUGS))

    for (const post of posts) {
      // an intro, then at least four sections
      expect(
        walk(post.content.root.children).filter(({ tag }) => tag === 'h2').length,
      ).toBeGreaterThanOrEqual(4)
    }

    const sidebarTypes = new Set(
      posts.flatMap((post) =>
        post.sidebar.map(({ blockType }: { blockType: string }) => blockType),
      ),
    )
    expect(sidebarTypes).toEqual(new Set(SIDEBAR_BLOCK_SLUGS))
  })
})

describe('Pixabay videos', () => {
  const PIXABAY_API = 'https://pixabay.com/api/videos/'

  /** A Pixabay video hit; `duration` in seconds. */
  const hit = (id: number, duration = 12) => ({
    id,
    duration,
    pageURL: `https://pixabay.com/videos/${id}/`,
    tags: 'sea',
    user: 'Jane',
    user_id: 7,
    videos: {
      small: { url: `https://cdn.pixabay.com/video/${id}_small.mp4` },
      tiny: { url: '', thumbnail: '' },
    },
  })

  const HITS = [...Array.from({ length: 15 }, (_unused, index) => hit(index + 1)), hit(99, 60)]

  const existingVideo = (pixabayId: number) => ({
    id: `existing-${pixabayId}`,
    filename: `seeded-dummy-video-pixabay-${pixabayId}.mp4`,
  })

  const findWithVideos =
    (videos: { id: string; filename: string }[]) =>
    async (args: { collection: string; where?: Record<string, unknown> }) => {
      if (args.collection === 'videos') return { docs: videos }

      return findWith()(args)
    }

  const videoCreates = () =>
    create.mock.calls.map(([args]) => args).filter(({ collection }) => collection === 'videos')

  const pixabayRequests = () =>
    fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.startsWith(PIXABAY_API))

  /** Every video relation of the created posts, heroes and Kitchen Sink included, in order. */
  const videoRelations = (): string[] =>
    createdPosts().flatMap((post) => [
      ...(post.hero?.slides ?? [])
        .filter(({ media }: { media?: { relationTo: string } }) => media?.relationTo === 'videos')
        .map(({ media }: { media: { value: string } }) => media.value),
      ...walk(post.content.root.children)
        .filter(({ type, relationTo }) => type === 'upload' && relationTo === 'videos')
        .map(({ value }) => String(value)),
    ])

  beforeEach(() => {
    vi.stubEnv('PIXABAY_API_KEY', 'test-api-key')
    fetchMock.mockImplementation(async (url: string) =>
      String(url).startsWith(PIXABAY_API)
        ? Response.json({ total: HITS.length, totalHits: HITS.length, hits: HITS })
        : new Response(new Uint8Array([1, 2, 3])),
    )
    create.mockImplementation(async ({ collection, file }) => ({
      id: collection === 'videos' ? file.name : collection === 'images' ? 'image-1' : 'created',
    }))
  })

  it('imports a different short video per relation up to ten, then reuses them', async () => {
    find.mockImplementation(findWithVideos([]))

    await seedPosts(makePayload(), 20)

    const names = videoCreates().map(({ file }) => file.name)
    expect(names).toHaveLength(10)
    expect(new Set(names).size).toBe(10)
    expect(names).not.toContain('seeded-dummy-video-pixabay-99.mp4')
    expect(videoCreates()[0]).toMatchObject({
      data: {
        generatorFlags: ['seeded-dummy', 'pixabay-import'],
        attribution: { authorName: 'Jane', studioName: 'Pixabay', license: 'pixabay' },
      },
      file: { mimetype: 'video/mp4' },
    })

    const relations = videoRelations()
    expect(relations.length).toBeGreaterThan(10)
    expect(new Set(relations.slice(0, 10)).size).toBe(10)
    expect(relations.every((id) => names.includes(id))).toBe(true)
  })

  it('uses the seeded videos of earlier runs first and never imports one twice', async () => {
    find.mockImplementation(findWithVideos([existingVideo(1), existingVideo(2)]))

    await seedPosts(makePayload(), 0)

    const kitchenSinkVideos = videoRelations()
    expect(kitchenSinkVideos.slice(0, 2)).toEqual(['existing-1', 'existing-2'])
    expect(videoCreates()).toHaveLength(1)
    expect(videoCreates()[0]?.file.name).not.toMatch(/pixabay-(1|2)\.mp4$/)
  })

  it('reuses existing videos without a PIXABAY_API_KEY and requests nothing', async () => {
    vi.stubEnv('PIXABAY_API_KEY', '')
    find.mockImplementation(findWithVideos([existingVideo(1)]))

    await seedPosts(makePayload(), 0)

    expect(videoRelations()).toEqual(['existing-1', 'existing-1', 'existing-1'])
    expect(pixabayRequests()).toHaveLength(0)
  })

  it('seeds without videos when there are none and Pixabay fails', async () => {
    find.mockImplementation(findWithVideos([]))
    fetchMock.mockImplementation(async (url: string) =>
      String(url).startsWith(PIXABAY_API)
        ? new Response('API rate limit exceeded', { status: 429 })
        : new Response(new Uint8Array([1, 2, 3])),
    )
    const payload = makePayload()

    const result = await seedPosts(payload, 2)

    expect(result.created).toBe(2)
    expect(videoCreates()).toHaveLength(0)
    expect(videoRelations()).toEqual([])
    expect(JSON.stringify(createdPosts())).not.toContain('seed-video-slot')
    expect(payload.logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('Pixabay video import failed'),
    )
  })

  it('is deleted by cleanPosts', async () => {
    find.mockImplementation(async ({ collection }) =>
      collection === 'videos' ? { docs: [existingVideo(1)] } : { docs: [] },
    )

    const result = await cleanPosts(makePayload())

    expect(result.deletedMedia).toBe(1)
    expect(deleteFn).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'videos', id: 'existing-1' }),
    )
  })
})
