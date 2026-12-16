import { Suspense } from 'react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'

import { ArticleLayout, type ArticleLayoutProps } from '@/components/ArticleLayout'
import { HeroMedia } from '@/components/HeroMedia'
import { PageFallback } from '@/components/PageFallback'
import { postAudioSection } from '@/components/PostAudio'
import { PostHeroHeader } from '@/components/PostHero'
import { PostMeta } from '@/components/PostMeta'
import { PUBLISHED_OR_UNVERSIONED_WHERE } from '@/lib/access/publishedWhere'
import { fetchPostBySlug } from '@/lib/fetchers/fetchPostBySlug'
import { generateContentURL } from '@/lib/generateContentURL'
import { generateMeta } from '@/lib/generateMeta'
import { isNonNullObject } from '@/lib/isNonNullObject'
import { JsonLd, pixels, postGraph } from '@/lib/jsonLd'
import { ogImageMetadata } from '@/lib/og/ogImageMetadata'
import { placeholderParams } from '@/lib/placeholderParams'
import { CollectionSlug } from '@/types/collections'

export async function generateStaticParams() {
  const payload = await getPayload({
    config,
  })

  const { docs } = await payload.find({
    collection: CollectionSlug.BlogPosts,
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    where: PUBLISHED_OR_UNVERSIONED_WHERE,
    select: {
      slug: true,
    },
  })

  if (docs.length === 0) {
    return placeholderParams('/blog/post/[slug]')
  }

  return docs.map(({ slug }) => ({
    slug,
  }))
}

export default async function BlogPostShell(props: PageProps<'/blog/post/[slug]'>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <BlogPost {...props} />
    </Suspense>
  )
}

async function BlogPost({ params }: PageProps<'/blog/post/[slug]'>) {
  const { slug } = await params
  const { isEnabled: draft } = await draftMode()

  const post = await fetchPostBySlug({ slug, draft })

  if (!post) return notFound()

  const { title, content, hero, createdAt, updatedAt, topics, sidebar } = post
  // SAFETY: the fetcher reduces localized fields to one language, which only changes the static
  // type; the stored sidebar blocks have the generated shape.
  const sidebarBlocks = sidebar as ArticleLayoutProps['sidebar']
  const baseUrl = process.env.SERVER_URL

  // topics are a polymorphic hasMany relation — only populated entries are usable
  const topicList = (topics ?? [])
    .map(({ value }) => value)
    .filter((value) => isNonNullObject(value))

  const ogImage = ogImageMetadata(
    {
      collection: CollectionSlug.BlogPosts,
      slug,
    },
    title,
    updatedAt,
  )

  const structuredData = postGraph({
    siteUrl: baseUrl,
    slug,
    title,
    description: post.meta?.description,
    excerpt: post.excerpt,
    createdAt,
    updatedAt,
    hero,
    topics,
    wordCount: post.wordCount,
    readingTime: post.readingTime,
    audio: post.audio?.file,
    ogImage: {
      '@type': 'ImageObject',
      url: new URL(ogImage.url, baseUrl).href,
      width: pixels(ogImage.width),
      height: pixels(ogImage.height),
      caption: ogImage.alt,
    },
  })

  return (
    <div className="flex w-full flex-col bg-background text-foreground">
      <JsonLd nodes={structuredData} />
      <div className="flex flex-1 items-center justify-center">
        <section className="w-full">
          <HeroMedia fallbackAlt={title} slides={hero?.slides}>
            <PostHeroHeader title={title} description={post.meta?.description} topics={topicList} />
          </HeroMedia>

          <ArticleLayout
            meta={
              <PostMeta
                className="mb-10 border-b border-border pb-4"
                createdAt={createdAt}
                readingTime={post.readingTime}
              />
            }
            sidebarLead={postAudioSection(post.audio?.file)}
            content={content}
            sidebar={sidebarBlocks}
            currentHref={generateContentURL({ collection: CollectionSlug.BlogPosts, slug })}
            emptyMessage="This post has no content yet."
          />
        </section>
      </div>
    </div>
  )
}

export async function generateMetadata({
  params,
}: PageProps<'/blog/post/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const doc = await fetchPostBySlug({ slug })

  return generateMeta({
    doc,
    collection: CollectionSlug.BlogPosts,
  })
}
