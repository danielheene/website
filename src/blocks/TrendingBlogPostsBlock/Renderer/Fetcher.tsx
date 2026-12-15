import { fetchTrendingBlogPosts } from '@/lib/fetchers/fetchTrendingBlogPosts'
import { reduceDataToBilingualLanguage } from '@/lib/i18n'

import { TrendingBlogPostsBlockView } from './View'

const TRENDING_WINDOW_DAYS = 7

type TrendingBlogPostsBlockRendererProps = {
  blockType?: string
  heading?: {
    en?: string | null
    de?: string | null
  } | null
  postCount?: number | null
}

/** Loads the most-read posts of the last week for `TrendingBlogPostsBlockView`. */
export const TrendingBlogPostsBlockRenderer = async ({
  heading,
  postCount,
}: TrendingBlogPostsBlockRendererProps) => {
  const posts = await fetchTrendingBlogPosts({
    days: TRENDING_WINDOW_DAYS,
    limit: postCount ?? 4,
  })

  if (!posts || posts.length === 0) return null

  return (
    <TrendingBlogPostsBlockView
      heading={(heading ? reduceDataToBilingualLanguage(heading) : undefined) ?? undefined}
      posts={posts}
    />
  )
}
