import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

import type { ImageObjectLeaf } from 'schema-dts'

import { attributionText, resolveAttribution } from '@/lib/attribution'
import { isNonNullObject } from '@/lib/isNonNullObject'
import type { MediaImage } from '@/types/payload'

import { absoluteUrl, pixels } from './ids'

/** A Lexical value as plain text on one line, or undefined when it holds none. */
// oxlint-disable-next-line anti-slop/no-unknown-parameters -- parses Payload JSON of any collection or global
export const lexicalToText = (value: unknown): string | undefined => {
  if (!isNonNullObject(value) || !('root' in value)) return undefined

  // SAFETY: `root` is the one property every serialized Lexical state has.
  const text = convertLexicalToPlaintext({
    data: value as Parameters<typeof convertLexicalToPlaintext>[0]['data'],
  })
    .replaceAll(/\s+/g, ' ')
    .trim()

  return text || undefined
}

export type ImageLike = Pick<MediaImage, 'url'> &
  Partial<Pick<MediaImage, 'width' | 'height' | 'alt' | 'attribution'>>

/**
 * A populated image upload. The images collection's default populate omits
 * `mimeType`, so a relation into it is recognized by its `url` alone; every
 * caller only passes values of fields that can only point at images.
 */
export const isImageLike = (value: unknown): value is ImageLike =>
  value !== null &&
  typeof value === 'object' &&
  'url' in value &&
  typeof value.url === 'string' &&
  value.url.length > 0

/** An uploaded image as an `ImageObject`, credited with its attribution. */
export const toImageObject = (media: ImageLike, siteUrl: string): ImageObjectLeaf | undefined => {
  if (!media.url) return undefined

  const url = absoluteUrl(media.url, siteUrl)

  const image: ImageObjectLeaf = {
    '@type': 'ImageObject',
    url,
    contentUrl: url,
  }

  if (media.width) image.width = pixels(media.width)

  if (media.height) image.height = pixels(media.height)

  if (media.alt) image.caption = media.alt

  const attribution = resolveAttribution(media.attribution)

  if (!attribution) return image

  const creditText = attributionText(attribution) ?? lexicalToText(attribution.notes)

  if (creditText) image.creditText = creditText

  if (attribution.author) {
    image.creator = {
      '@type': 'Person',
      name: attribution.author.name,
      ...(attribution.author.url?.startsWith('http') && { url: attribution.author.url }),
    }
  }

  if (attribution.license?.url) image.license = attribution.license.url

  return image
}

/** Every populated image slide of a hero, in slide order. */
// oxlint-disable-next-line anti-slop/no-unknown-parameters -- parses Payload JSON of any collection or global
export const heroImageObjects = (slides: unknown, siteUrl: string): ImageObjectLeaf[] =>
  // oxlint-disable-next-line anti-slop/no-unknown-parameters -- parses Payload JSON of any collection or global
  (Array.isArray(slides) ? slides : []).flatMap((slide: unknown) => {
    if (!isNonNullObject(slide) || !('media' in slide)) return []

    const { media } = slide

    const isImageUpload =
      isNonNullObject(media) && 'relationTo' in media && media.relationTo === 'images'

    const value = isImageUpload && 'value' in media ? media.value : undefined
    const image = isImageLike(value) ? toImageObject(value, siteUrl) : undefined

    return image ? [image] : []
  })
