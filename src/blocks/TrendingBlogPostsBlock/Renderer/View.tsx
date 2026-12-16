import type { JSX } from 'react'

import { Headline } from '@/components/Headline'
import { getPostCardMedia, PostCard } from '@/components/PostCard'
import type { TrendingBlogPost } from '@/lib/fetchers/fetchTrendingBlogPosts'

export type TrendingBlogPostsBlockViewProps = {
  heading?: string
  posts: TrendingBlogPost[]
}

/** The most-read posts of the last days as a row of compact cards; nothing without posts. */
export const TrendingBlogPostsBlockView = ({
  heading,
  posts,
}: TrendingBlogPostsBlockViewProps): JSX.Element | null => {
  if (posts.length === 0) return null

  return (
    <section className="container py-16">
      {heading && (
        <Headline variant="section" className="mb-8">
          {heading}
        </Headline>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {posts.map(({ slug, post }) => (
          <PostCard
            key={slug}
            variant="compact"
            headingLevel="h3"
            href={`/blog/post/${slug}`}
            title={post.title}
            media={getPostCardMedia(post.hero?.slides, post.title)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ))}
      </div>
    </section>
  )
}
