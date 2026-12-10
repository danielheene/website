import type { StaticImageData } from 'next/image'

import { SHADER_PRESET_MAP } from '@/components/HeroMedia/shaderPresets'
import { toSlideItems } from '@/components/HeroMedia/toSlideItems'
import type { BlogPostData } from '@/types/payload'

export type PostCardSlides = NonNullable<BlogPostData['hero']>['slides']

export type PostCardMedia =
  | {
      kind: 'image'
      url: string
      alt: string
      blurDataURL?: string | null
    }
  | {
      kind: 'static'
      src: StaticImageData
    }

/**
 * The picture a post card shows: the hero's first slide (a fixed-size card can't depict a
 * carousel). A video slide shows its poster, a shader slide its preset's thumbnail. A shader preset
 * that has since been renamed or removed yields nothing rather than throwing, since the stored key
 * comes from the database.
 */
export const getPostCardMedia = (
  slides: PostCardSlides,
  title: string,
): PostCardMedia | undefined => {
  const [firstSlide] = toSlideItems(slides, title)

  if (!firstSlide) return undefined

  if (firstSlide.kind === 'image') {
    return firstSlide.url
      ? {
          kind: 'image',
          url: firstSlide.url,
          alt: firstSlide.alt || title,
          blurDataURL: firstSlide.blurDataURL,
        }
      : undefined
  }

  if (firstSlide.kind === 'video') {
    return firstSlide.poster
      ? {
          kind: 'image',
          url: firstSlide.poster,
          alt: title,
          blurDataURL: firstSlide.blurDataURL,
        }
      : undefined
  }

  const thumbnail = SHADER_PRESET_MAP[firstSlide.presetKey]?.thumbnail

  return thumbnail
    ? {
        kind: 'static',
        src: thumbnail,
      }
    : undefined
}
