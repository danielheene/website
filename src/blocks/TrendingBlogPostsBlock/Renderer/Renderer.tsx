import { Headline } from '@/components/Headline'
import { getPostCardMedia, PostCard } from '@/components/PostCard'
import { fetchTrendingBlogPosts } from '@/lib/fetchers/fetchTrendingBlogPosts'
import { reduceDataToBilingualLanguage } from '@/lib/i18n'

const TRENDING_WINDOW_DAYS = 7

type TrendingBlogPostsBlockRendererProps = {
  blockType?: string
  heading?: {
    en?: string | null
    de?: string | null
  } | null
  postCount?: number | null
}

export const TrendingBlogPostsBlockRenderer = async ({
  heading,
  postCount,
}: TrendingBlogPostsBlockRendererProps) => {
  const posts = await fetchTrendingBlogPosts({
    days: TRENDING_WINDOW_DAYS,
    limit: postCount ?? 4,
  })

  if (!posts || posts.length === 0) return null

  const resolvedHeading = heading ? reduceDataToBilingualLanguage(heading) : undefined

  return (
    <section className="container py-16">
      {resolvedHeading && (
        <Headline variant="section" className="mb-8">
          {resolvedHeading}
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
