import type { Payload } from 'payload'

import { isString } from 'lodash-es'

import {
  FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX,
  HEADER_NAVIGATION_SLUG,
  META_NAVIGATION_SLUG,
} from '@/collections/NavMenus/constants'
import { SHADER_PRESET_META } from '@/components/HeroMedia/shaderPresetMeta'
import { generateSlug } from '@/lib/generateSlug'
import { clearReferences } from '@/lib/references'
import {
  KITCHEN_SINK_SLUG,
  KITCHEN_SINK_TITLE,
  kitchenSinkContent,
  kitchenSinkSidebar,
} from '@/lib/seed/kitchenSink'
import { chance, createRandom, IS_ITALIC, paragraph, pick, root, text } from '@/lib/seed/lexical'
import { INTROS, postArticle, postSidebar } from '@/lib/seed/postContent'
import { createSeedVideoPool, SEED_VIDEO_PREFIX, type SeedVideoPool } from '@/lib/seed/seedVideos'
import { seedTopics } from '@/lib/seed/topics'
import { CollectionSlug } from '@/types/collections'
import type { BlogPostData } from '@/types/payload'

export type SeedProgress = {
  step: string
  current: number
  total: number
}

const SEED_PREFIX = 'seeded-dummy'

const POST_TITLES = [
  'Getting started with strict TypeScript configs',
  'Server Components explained with real examples',
  'Modeling content in Payload without regrets',
  'CI pipelines that stay fast as the repo grows',
  'Design tokens that survive a rebrand',
  'Writing unit tests people actually maintain',
  'Advanced generics without the headache',
  'Streaming and Suspense in production',
  'Access control patterns for Payload collections',
  'Docker Compose setups for local development',
  'Component APIs that scale with the team',
  'E2E testing CMS-driven pages',
  'Discriminated unions as an architecture tool',
  'Caching strategies for App Router',
  'Payload hooks: the good, the bad, the loops',
  'Zero-downtime deployments on a budget',
  'Dark mode without the flash of wrong theme',
  'Mocking less, testing more',
  'Type-safe environment variables end to end',
  'Partial prerendering in practice',
  'Migrating legacy content into Payload',
  'Observability for side projects',
  'Accessible focus management in modals',
  'Property-based testing for parsers',
  'Branded types for domain safety',
  'Route handlers vs server actions',
  'Versioned APIs with Payload globals',
  'Secrets management for solo developers',
  'Animating layout changes responsibly',
  'Snapshot tests: when they help, when they hurt',
] as const

const postTitleFor = (index: number): string => {
  const base = POST_TITLES[(index - 1) % POST_TITLES.length]
  const cycle = Math.floor((index - 1) / POST_TITLES.length)

  return cycle === 0 ? base : `${base} (${cycle + 1})`
}

/**
 * A hand-written-looking excerpt, so seeded posts never queue the
 * Claude-backed `generateBlogPostExcerpt` task (CI has no API key).
 */
const lexicalExcerpt = (title: string) => {
  const random = createRandom(`${title}:excerpt`)

  // SAFETY: the seed builders produce the JSON Lexical persists
  return root([
    paragraph([
      text(`${pick(random, INTROS)} A look at `),
      text(title, IS_ITALIC),
      text(' and the decisions that shaped it.'),
    ]),
  ]) as BlogPostData['excerpt']
}

const createSeedImage = async (payload: Payload, key: number | string): Promise<string> => {
  const filename = `${SEED_PREFIX}-post-${key}.jpg`
  const source = `https://picsum.photos/seed/${SEED_PREFIX}-post-${key}/1600/900`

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
      alt: `Placeholder image for seeded post ${key}`,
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
 * Resolves `count` topic ids to relate a seeded post to: reuses existing
 * seeded-dummy topics first, creating only the shortfall via `seedTopics` —
 * so `seedPosts` never requires topics to be seeded first as a manual
 * prerequisite.
 *
 * `seedTopics(payload, N)` is idempotent-by-slug, not "create N more": it
 * walks the title pool from index 1 and skips any slot whose slug already
 * exists, so requesting exactly the shortfall can under-create when some of
 * those pool slots are already taken. To guarantee `count` ids regardless,
 * request a growing batch and re-check until the count is actually met.
 * `topicFor`'s cycling (it appends " 2", " 3", ... once the base pool is
 * exhausted) means a large enough request always eventually mints enough
 * *new* topics, so this is bounded rather than truly unbounded — the
 * iteration cap is just a defensive backstop.
 */
const resolveTopicIds = async (payload: Payload, count: number): Promise<string[]> => {
  const findSeededTopics = async () => {
    const { docs } = await payload.find({
      collection: CollectionSlug.BlogTopics,
      where: {
        generatorFlags: {
          in: ['seeded-dummy'],
        },
      },
      limit: count,
      pagination: false,
      trash: true,
    })

    return docs.map((topic) => String(topic.id))
  }

  let ids = await findSeededTopics()

  const MAX_ATTEMPTS = 10

  for (let attempt = 1; ids.length < count && attempt <= MAX_ATTEMPTS; attempt += 1) {
    // Request more than the raw shortfall each attempt: seedTopics may skip
    // pool slots that already exist (possibly outside the `count` we can
    // see here, e.g. from concurrent seeding), so asking for exactly the
    // shortfall can repeat the same under-creation. Growing the request
    // size each attempt guarantees progress within the pool's cycling.
    const shortfall = count - ids.length
    await seedTopics(payload, shortfall * attempt)
    ids = await findSeededTopics()
  }

  if (ids.length < count) {
    // Hoisted resolution means a single short-return now affects every post
    // in the run, so make it visible rather than silently degrading.
    payload.logger.warn(
      `resolveTopicIds: wanted ${count} seeded topics, resolved ${ids.length} after ${MAX_ATTEMPTS} attempts`,
    )
  }

  return ids.slice(0, count)
}

/** Ids of the menus a sidebar may show: every menu but the header's, the footer's and the legal one. */
const findSidebarMenuIds = async (payload: Payload): Promise<string[]> => {
  const { docs } = await payload.find({
    collection: CollectionSlug.NavMenus,
    where: {
      and: [
        { slug: { not_in: [HEADER_NAVIGATION_SLUG, META_NAVIGATION_SLUG] } },
        { slug: { not_like: FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX } },
      ],
    },
    select: { slug: true },
    limit: 10,
    pagination: false,
  })

  return (docs ?? []).map(({ id }) => String(id))
}

/** Ids of seeded posts that already exist, for internal links and relationships to point at. */
const findSeededPostIds = async (payload: Payload): Promise<string[]> => {
  const { docs } = await payload.find({
    collection: CollectionSlug.BlogPosts,
    where: {
      and: [
        { generatorFlags: { in: ['seeded-dummy'] } },
        { slug: { not_equals: KITCHEN_SINK_SLUG } },
      ],
    },
    select: { slug: true },
    limit: 10,
    pagination: false,
  })

  return (docs ?? []).map(({ id }) => String(id))
}

/** The image of a hero's first slide, as an id. */
const heroImageId = (hero: BlogPostData['hero']): string | undefined => {
  const media = hero?.slides?.[0]?.media

  if (media?.relationTo !== 'images') return undefined

  return isString(media.value) ? media.value : String(media.value.id)
}

/**
 * Creates the Kitchen Sink post (slug `kitchen-sink`), the one reference post showing every
 * styling, or rebuilds the content of the existing one while it still carries `seeded-dummy`,
 * so it follows changes to the editor. A post under that slug without the flag is left alone.
 */
const upsertKitchenSink = async (
  payload: Payload,
  {
    topicIds,
    relatedPostId,
    menuId,
    videos,
  }: { topicIds: string[]; relatedPostId?: string; menuId?: string; videos?: SeedVideoPool },
): Promise<'created' | 'updated' | 'skipped'> => {
  const {
    docs: [existing],
  } = await payload.find({
    collection: CollectionSlug.BlogPosts,
    where: { slug: { equals: KITCHEN_SINK_SLUG } },
    limit: 1,
    depth: 0,
    pagination: false,
    trash: true,
  })

  if (existing && !existing.generatorFlags?.includes('seeded-dummy')) return 'skipped'

  const imageId = existing
    ? heroImageId(existing.hero)
    : await createSeedImage(payload, KITCHEN_SINK_SLUG)

  const content = root(kitchenSinkContent({ imageId, video: videos?.claim, relatedPostId }))

  const data = {
    // SAFETY: the seed builders produce the JSON Lexical persists
    content: (videos ? await videos.resolve(content) : content) as BlogPostData['content'],
    sidebar: kitchenSinkSidebar(menuId),
    _status: 'published' as const,
  }

  if (existing) {
    await payload.update({
      collection: CollectionSlug.BlogPosts,
      id: existing.id,
      context: { skipRevalidate: true },
      data,
      draft: false,
    })

    return 'updated'
  }

  await payload.create({
    collection: CollectionSlug.BlogPosts,
    context: { skipRevalidate: true },
    data: {
      ...data,
      title: KITCHEN_SINK_TITLE,
      slug: KITCHEN_SINK_SLUG,
      hero: {
        slides: imageId
          ? [{ slideType: 'image', media: { relationTo: 'images', value: imageId } }]
          : [],
      },
      topics: topicIds.map((id) => ({ relationTo: 'topics' as const, value: id })),
      excerpt: lexicalExcerpt(KITCHEN_SINK_TITLE),
      generatorFlags: ['seeded-dummy'],
    },
    draft: false,
  })

  return 'created'
}

/**
 * Creates `count` fixture BlogPosts, each with a downloaded hero image, a
 * Pixabay video or a live shader as hero, a full generated article, sidebar blocks and 1-2 related topics — creating its own
 * seeded topics if too few already exist. Idempotent by slug, tagged
 * `generatorFlags: ['seeded-dummy']`. Then creates or refreshes the Kitchen Sink post.
 */
export const seedPosts = async (
  payload: Payload,
  count: number,
  onProgress?: (progress: SeedProgress) => void,
): Promise<{
  created: number
  kitchenSink: 'created' | 'updated' | 'skipped'
}> => {
  let created = 0
  const menuIds = await findSidebarMenuIds(payload)
  const relatedPostIds = await findSeededPostIds(payload)
  const videos = await createSeedVideoPool(payload, onProgress)

  // Resolve a topic pool sized to the corpus (not just the 1-2 any single
  // post needs) exactly once: per-post resolution meant a redundant find
  // round-trip per post and handed every post the same leading topic(s).
  // Each post then rotates into this wider pool by index so topics spread
  // across the whole corpus, not just alternate between two. Capped at
  // MAX_TOPIC_POOL_SIZE so a large --count doesn't demand an equally large
  // topic pool — seedTopics' own title pool cycles with numeric suffixes
  // past that point anyway, which buys nothing for post-topic variety.
  const MAX_TOPICS_PER_POST = 2
  const MAX_TOPIC_POOL_SIZE = 6
  const topicPoolSize = Math.max(MAX_TOPICS_PER_POST, Math.min(count, MAX_TOPIC_POOL_SIZE))
  const availableTopicIds = count > 0 ? await resolveTopicIds(payload, topicPoolSize) : []

  for (let index = 1; index <= count; index += 1) {
    const title = postTitleFor(index)
    const slug = `${SEED_PREFIX}-post-${generateSlug(title)}`

    onProgress?.({
      step: `Checking ${slug}`,
      current: index,
      total: count,
    })

    const { docs: existing } = await payload.find({
      collection: CollectionSlug.BlogPosts,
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
    const useVideo = !useShader && videos !== undefined && chance(random, 0.25)

    let imageId: string | undefined
    let slides: NonNullable<BlogPostData['hero']>['slides']

    if (useShader) {
      slides = [
        {
          slideType: 'shader',
          shader: pick(random, SHADER_PRESET_META).key,
        },
      ]
    } else if (useVideo && videos) {
      slides = [
        {
          slideType: 'video',
          media: {
            relationTo: 'videos',
            value: videos.claim(),
          },
        },
      ]
    } else {
      onProgress?.({
        step: `Creating hero image for ${slug}`,
        current: index,
        total: count,
      })

      imageId = await createSeedImage(payload, index)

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

    const topicCount = Math.min(1 + (index % 3 === 0 ? 1 : 0), availableTopicIds.length)
    const offset = availableTopicIds.length > 0 ? index % availableTopicIds.length : 0

    const topicIds = Array.from(
      {
        length: topicCount,
      },
      (_unused, slot) => availableTopicIds[(offset + slot) % availableTopicIds.length],
    )

    onProgress?.({
      step: `Creating ${slug}`,
      current: index,
      total: count,
    })

    const postData = {
      title,
      slug,
      hero: {
        slides,
      },
      topics: topicIds.map((id) => ({
        relationTo: 'topics' as const,
        value: id,
      })),
      // SAFETY: the seed builders produce the JSON Lexical persists
      content: root(
        postArticle(title, {
          random,
          imageIds: imageId ? [imageId] : [],
          video: videos?.claim,
          relatedPostIds,
        }),
      ) as BlogPostData['content'],
      sidebar: postSidebar(random, menuIds),
      excerpt: lexicalExcerpt(title),
      generatorFlags: ['seeded-dummy' as const],
      _status: 'published' as const,
    }

    const post = await payload.create({
      collection: CollectionSlug.BlogPosts,
      context: {
        skipRevalidate: true,
      },
      // each video placeholder becomes a video: a fresh one while the pool still grows
      data: videos ? await videos.resolve(postData) : postData,
      draft: false,
    })

    relatedPostIds.push(String(post.id))
    created += 1
  }

  onProgress?.({
    step: `Creating or refreshing ${KITCHEN_SINK_SLUG}`,
    current: count,
    total: count,
  })

  const kitchenSink = await upsertKitchenSink(payload, {
    topicIds: availableTopicIds.slice(0, 2),
    relatedPostId: relatedPostIds[0],
    menuId: menuIds[0],
    videos,
  })

  return {
    created,
    kitchenSink,
  }
}

/**
 * Deletes every seeded-dummy BlogPosts document, then deletes the hero
 * image each one referenced — but only if that image still carries
 * seeded-dummy at delete time, the same live re-check `cleanPages` uses —
 * and the seeded videos the posts shared.
 * Does not touch BlogTopics; run `cleanTopics` separately for that.
 */
export const cleanPosts = async (
  payload: Payload,
  onProgress?: (progress: SeedProgress) => void,
): Promise<{
  deleted: number
  deletedMedia: number
}> => {
  const { docs: posts } = await payload.find({
    collection: CollectionSlug.BlogPosts,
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

  for (const post of posts) {
    for (const slide of post.hero?.slides ?? []) {
      if (slide.media?.relationTo === 'images') {
        const { value } = slide.media
        mediaIds.add(isString(value) ? value : String(value.id))
      }
    }
  }

  let deleted = 0

  for (const [index, post] of posts.entries()) {
    onProgress?.({
      step: `Deleting ${post.slug}`,
      current: index + 1,
      total: posts.length,
    })

    await payload.delete({
      collection: CollectionSlug.BlogPosts,
      id: post.id,
      context: {
        skipRevalidate: true,
      },
      trash: true,
    })
    // the delete only queues the sync that drops these rows; the guard of the media and
    // topics deleted next must not still count this document
    await clearReferences({
      payload,
      sourceCollection: CollectionSlug.BlogPosts,
      sourceId: String(post.id),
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

  const { docs: videos } = await payload.find({
    collection: CollectionSlug.MediaVideos,
    where: {
      and: [
        { generatorFlags: { in: ['seeded-dummy'] } },
        { filename: { like: SEED_VIDEO_PREFIX } },
      ],
    },
    select: { filename: true },
    limit: 0,
    pagination: false,
  })

  for (const video of videos) {
    await payload.delete({
      collection: CollectionSlug.MediaVideos,
      id: video.id,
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
