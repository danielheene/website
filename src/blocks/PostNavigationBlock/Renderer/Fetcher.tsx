import type { JSX } from 'react'

import { isString } from 'lodash-es'

import { getPostCardMedia } from '@/components/PostCard'
import { PostNavigation, type PostNavigationLink } from '@/components/PostNavigation'
import { fetchPostTeasers, type PostTeaser } from '@/lib/fetchers/fetchPostTeasers'
import { generateContentPath } from '@/lib/generateContentPath'
import { BlockData, BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'

type PostNavigationBlockRendererProps = Partial<BlockData<BlockSlug['PostNavigation']>>

type DirectionData = NonNullable<PostNavigationBlockRendererProps['previous']>

const postId = (group: DirectionData | null | undefined): string | undefined => {
  const post = group?.post

  if (!post) return undefined

  return isString(post) ? post : post.id
}

const toLink = (
  group: DirectionData | null | undefined,
  posts: Map<string, PostTeaser>,
): PostNavigationLink | undefined => {
  const id = postId(group)
  const post = id ? posts.get(id) : undefined

  if (!post) return undefined

  const title = group?.title?.trim() || post.title

  return {
    href: generateContentPath(CollectionSlug.BlogPosts, post.slug),
    title,
    media: getPostCardMedia(post.hero?.slides, post.title),
  }
}

/**
 * The previous and next article buttons. The posts are loaded here, not taken from the block's
 * populated relation, so an unpublished article is left out and its hero is always populated.
 */
export const PostNavigationBlockRenderer = async ({
  previous,
  next,
}: PostNavigationBlockRendererProps): Promise<JSX.Element | null> => {
  const ids = [postId(previous), postId(next)].filter((id): id is string => !!id)

  if (ids.length === 0) return null

  const posts = await fetchPostTeasers(ids)

  return (
    <PostNavigation
      className="my-10"
      previous={toLink(previous, posts)}
      next={toLink(next, posts)}
    />
  )
}
