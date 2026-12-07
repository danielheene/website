import { isString } from 'lodash-es'

import { SHADER_PRESET_MAP, type ShaderPresetKey } from '@/components/HeroMedia/shaderPresets'
import { isNonNullObject } from '@/lib/isNonNullObject'

type PopulatedMediaValue = {
  url?: string | null
  blurDataURL?: string | null
  // Matches `MediaVideo['thumbnails']`'s real shape: a polymorphic upload
  // relation, populated or not.
  thumbnails?:
    | {
        value?:
          | string
          | {
              url?: string | null
              blurDataURL?: string | null
            }
      }[]
    | null
}

/**
 * Just enough of a picked doc for a slide preview to render — never the
 * full doc. Keyed by media id, populated by `useHeroSlideFieldEditor`
 * whenever a slide is inserted/replaced; see `resolveSlideThumbnail`'s doc
 * comment for why this exists instead of reading straight off form state.
 */
export type MediaThumbnailCache = Record<string, PopulatedMediaValue>

/**
 * One row of `HeroSlidesField`'s array, as it appears in admin form state.
 * `media.value` is a bare id on any row this session added/replaced (see
 * `useHeroSlideFieldEditor`'s doc comment for why it can't stay a populated
 * object), but may still be the fully populated relation Payload sends down
 * on the document's initial load, before any edit — both are handled here.
 */
export type SlideRowData = {
  slideType?: 'image' | 'video' | 'shader'
  media?: {
    relationTo?: string
    value?: string | PopulatedMediaValue
  }
  shader?: ShaderPresetKey
}

export type ResolvedSlideThumbnail =
  | {
      kind: 'shader'
      presetKey: ShaderPresetKey
      label: string
    }
  | {
      kind: 'image-url'
      url: string
      blurDataURL?: string
    }
  | {
      kind: 'video-url'
      url: string
      /** The poster frame and its blur placeholder, once thumbnails exist. */
      posterUrl?: string
      blurDataURL?: string
    }
  | {
      kind: 'empty'
    }

/**
 * Resolves what a slide row's thumbnail should actually show: the shader
 * preset key (for `ShaderThumbnail`'s preview image), an image URL with its
 * blur placeholder, a video URL with its poster frame (or just the poster when
 * the video URL is unknown), or nothing yet (a fresh/pending row with no media
 * set). Shared by `RowLabel`, `SlideThumb`, and
 * `SingleSlideEditor` so every preview resolves the same way.
 *
 * `thumbnailCache` (the `id → {url}`/`{thumbnails}` map from
 * `useHeroSlideFieldEditor`) is consulted whenever `media.value` is a bare
 * id — which is any row this session added/replaced, once Payload's own
 * form-state sync has run. Rows populated straight from the document's
 * initial load instead carry the object directly and never need the cache.
 */
export const resolveSlideThumbnail = (
  data: SlideRowData | undefined,
  thumbnailCache?: MediaThumbnailCache,
): ResolvedSlideThumbnail => {
  const slideType = data?.slideType ?? 'image'

  if (slideType === 'shader' && data?.shader) {
    const preset = SHADER_PRESET_MAP[data.shader]

    if (preset) {
      return {
        kind: 'shader',
        presetKey: preset.key,
        label: preset.label,
      }
    }
  }

  const rawValue = data?.media?.value

  const populated: PopulatedMediaValue | undefined = isNonNullObject(rawValue)
    ? rawValue
    : isString(rawValue)
      ? thumbnailCache?.[rawValue]
      : undefined

  const rawUrl = slideType !== 'shader' ? populated?.url : undefined

  if (slideType === 'video') {
    const posterThumbnail = populated?.thumbnails?.find((thumbnail) =>
      isNonNullObject(thumbnail?.value),
    )?.value

    const posterUrl = isNonNullObject(posterThumbnail) ? posterThumbnail?.url : undefined

    const posterBlur =
      (isNonNullObject(posterThumbnail) ? posterThumbnail?.blurDataURL : undefined) ?? undefined

    if (rawUrl)
      return {
        kind: 'video-url',
        url: rawUrl,
        posterUrl: posterUrl ?? undefined,
        blurDataURL: posterBlur,
      }

    if (posterUrl)
      return {
        kind: 'image-url',
        url: posterUrl,
        blurDataURL: posterBlur,
      }

    return {
      kind: 'empty',
    }
  }

  if (rawUrl)
    return {
      kind: 'image-url',
      url: rawUrl,
      blurDataURL: populated?.blurDataURL ?? undefined,
    }

  return {
    kind: 'empty',
  }
}
