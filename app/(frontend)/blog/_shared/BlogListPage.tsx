import { Suspense } from 'react'
import { cacheLife, cacheTag } from 'next/cache'
import Link from 'next/link'
import config from '@payload-config'
import { getPayload } from 'payload'

import { cn } from 'tailwind-variants'

import { Pagination } from '@/components/Pagination'
import { getPostCardMedia, PostCard, PostCardSkeleton } from '@/components/PostCard'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { SegmentedControl } from '@/components/SegmentedControl'
import { PUBLISHED_WHERE } from '@/lib/access/publishedWhere'
import {
  BLOG_PATH,
  BLOG_SORT_OPTIONS,
  BLOG_SORTS,
  type BlogSort,
  buildBlogListingHref,
  POSTS_PER_PAGE,
  parseBlogListingParams,
} from '@/lib/blog/listing'
import { fetchSiteSettingsCached } from '@/lib/fetchers'
import { blogListingGraph, JsonLd, listedPostsGraph } from '@/lib/jsonLd'
import { isEmptyValue } from '@/lib/lexical/isEmptyValue'
import { CollectionSlug } from '@/types/collections'
import type { BlogPostData, Topic } from '@/types/payload'

import { FeaturedTopics } from '../[slug]/components/FeaturedTopics'
import { TopicIntro } from '../[slug]/components/TopicIntro'

const queryPublishedPosts = async ({
  topicId,
  page,
  sort,
}: {
  topicId?: string
  page: number
  sort: BlogSort
}) => {
  'use cache'
  cacheLife('max')
  cacheTag(CollectionSlug.BlogPosts)

  const payload = await getPayload({
    config,
  })

  return payload.find({
    collection: CollectionSlug.BlogPosts,
    draft: false,
    overrideAccess: false,
    limit: POSTS_PER_PAGE,
    page,
    sort: [...BLOG_SORT_OPTIONS[sort].sort],
    depth: 2,
    where: {
      // already implied by authenticatedOrPublished; kept explicit so the
      // listing stays correct should the query ever run with overrideAccess
      ...PUBLISHED_WHERE,
      ...(topicId && {
        'topics.value': {
          equals: topicId,
        },
      }),
    },
  })
}

// The Suspense fallback and the streamed grid share it, so the skeletons line
// up with the cards that replace them.
const POSTS_GRID_CLASS = cn(['grid gap-4 md:grid-cols-2'])

const SortControl = ({ basePath, sort }: { basePath: string; sort: BlogSort }) => (
  <SegmentedControl
    aria-label="Sort posts"
    value={sort}
    className="col-span-full mb-2 justify-end"
    items={BLOG_SORTS.map((option) => ({
      value: option,
      label: BLOG_SORT_OPTIONS[option].label,
      href: buildBlogListingHref(basePath, {
        sort: option,
      }),
    }))}
  />
)

const PostsGrid = async ({
  topicId,
  topicSlug,
  basePath,
  searchParams,
}: {
  topicId?: string
  topicSlug?: string
  basePath: string
  searchParams: BlogListPageProps['searchParams']
}) => {
  const { page, sort } = parseBlogListingParams(await searchParams)

  const {
    docs: posts,
    totalDocs,
    totalPages,
  } = await queryPublishedPosts({
    topicId,
    page,
    sort,
  })

  if (totalDocs === 0) {
    return <p className={cn(['text-muted-foreground'])}>No posts published yet.</p>
  }

  // The status is already sent by the time this renders (it streams behind a
  // Suspense boundary), so an out-of-range page gets a way back, not a 404.
  if (posts.length === 0) {
    return (
      <p className={cn(['col-span-full text-muted-foreground'])}>
        There is no page {page}.{' '}
        <Link
          href={buildBlogListingHref(basePath, {
            sort,
          })}
          className="underline"
        >
          Back to the first page
        </Link>
      </p>
    )
  }

  // SAFETY: published posts always carry a slug and creation date.
  const listedPosts = posts as BlogPostData[]

  return (
    <Reveal className={POSTS_GRID_CLASS}>
      <JsonLd
        nodes={listedPostsGraph({
          siteUrl: process.env.SERVER_URL,
          topicSlug,
          posts: listedPosts,
        })}
      />
      {totalDocs > 1 ? (
        <SortControl basePath={basePath} sort={sort} />
      ) : (
        <div className={cn(['col-span-full h-9'])} aria-hidden />
      )}
      {listedPosts.map((post, index) => (
        <PostCard
          key={post.id}
          href={`/blog/post/${post.slug}`}
          title={post.title}
          date={post.createdAt}
          media={getPostCardMedia(post.hero?.slides, post.title)}
          // the first row is in the first screen
          eager={index < 2}
          excerpt={
            !isEmptyValue(post.excerpt) && (
              <RichText
                data={post.excerpt}
                enableProse={false}
                // clamped here, not by the card: a clamp stops at RichText's `flow-root` box.
                // The paragraphs run inline, so the two lines span all of them.
                className="line-clamp-2 [&_p]:inline [&_p:not(:last-child)]:after:content-['_']"
              />
            )
          }
        />
      ))}
      <Pagination
        page={page}
        totalPages={totalPages}
        pageHref={(target) =>
          buildBlogListingHref(basePath, {
            page: target,
            sort,
          })
        }
      />
    </Reveal>
  )
}

export interface BlogListPageProps {
  /** Topic to filter by; omitted on the unfiltered /blog listing. */
  topic?: Topic | null
  /**
   * The route's unresolved `searchParams` (`?page=`, `?sort=`). Passed down as
   * a promise and only awaited inside the grid's Suspense boundary, so the
   * rest of the page still prerenders as a static shell under Cache
   * Components.
   */
  searchParams: PageProps<'/blog'>['searchParams']
}

/**
 * Shared post listing rendered by /blog and /blog/<topic>. Keeping one
 * component means the layout, header and pagination cannot drift between them.
 */
export const BlogListPage = async ({ topic, searchParams }: BlogListPageProps) => {
  const basePath = topic ? `${BLOG_PATH}/${topic.slug}` : BLOG_PATH

  const { description } = await fetchSiteSettingsCached()

  return (
    <section className={cn(['w-full py-32'])}>
      <div className={cn(['container'])}>
        <div className={cn(['grid w-full gap-16 lg:grid-cols-12'])}>
          <header
            className={cn([
              'top-24 flex h-fit flex-col items-center gap-5 self-start text-center lg:sticky lg:col-span-4 lg:items-start lg:gap-8 lg:text-left',
            ])}
          >
            <TopicIntro title={topic ? topic.title : 'All Posts'}>
              {topic?.content && !isEmptyValue(topic.content) && (
                <RichText data={topic.content} enableProse={false} />
              )}
            </TopicIntro>
            <div
              data-orientation="horizontal"
              role="none"
              data-slot="separator"
              className={cn([
                'shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch',
              ])}
            />
            <nav className={cn(['w-full min-w-0'])}>
              <Suspense>
                <FeaturedTopics currentSlug={topic ? topic.slug : '/'} />
              </Suspense>
            </nav>
          </header>
          <div className={cn(['lg:col-span-8'])}>
            <Suspense
              fallback={
                <div className={POSTS_GRID_CLASS}>
                  {Array.from(
                    {
                      length: 4,
                    },
                    (_, index) => (
                      <PostCardSkeleton key={index} />
                    ),
                  )}
                </div>
              }
            >
              <PostsGrid
                topicId={topic?.id}
                topicSlug={topic?.slug}
                basePath={basePath}
                searchParams={searchParams}
              />
            </Suspense>
          </div>
        </div>
      </div>
      <JsonLd
        nodes={blogListingGraph({
          siteUrl: process.env.SERVER_URL,
          blogDescription: description,
          topic: topic && {
            slug: topic.slug,
            title: topic.title,
            description: topic.meta?.description,
            content: topic.content,
            hero: topic.hero,
          },
        })}
      />
    </section>
  )
}
