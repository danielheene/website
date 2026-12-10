'use client'

import { type SyntheticEvent, useCallback, useId, useMemo, useState } from 'react'
import type { ImageProps } from 'next/image'
import NextImage from 'next/image'

import { type ClassValue, cn } from 'tailwind-variants'

import type { MediaImage } from '@/types/payload'

export interface ImageMediaProps
  extends
    Omit<
      ImageProps,
      'className' | 'alt' | 'src' | 'blurDataURL' | 'placeholder' | 'width' | 'height' | 'onLoad'
    >,
    Pick<MediaImage, 'blurDataURL' | 'url'> {
  // duoTone?: boolean
  className?: ClassValue
  loadedClassName?: ClassValue
  imgClassName?: ClassValue

  imgLoadedClassName?: ClassValue
  // nullable like the media fields they usually come from
  alt?: string | null
  width?: number | null
  height?: number | null
  // onClick?: (event: SyntheticEvent<HTMLImageElement>) => void
  onLoadAction?: (event: SyntheticEvent<HTMLImageElement>) => void
  // priority?: boolean
  // size?: string
  // src?: StaticImport | string
  // resource?: MediaImage
}

export const ImageMedia = ({
  className,
  loadedClassName,
  imgClassName,
  imgLoadedClassName,

  alt = '',
  url: src,
  sizes: sizesFromProps,
  fill,
  width,
  height,
  blurDataURL,
  onLoadAction = () => undefined,
  ...otherProps
}: ImageMediaProps) => {
  const [loaded, setLoaded] = useState<boolean>(false)
  const [revealed, setRevealed] = useState<boolean>(false)
  const filterId = useId()

  const fixedSrc = src ? new URL(src, process.env.NEXT_PUBLIC_SERVER_URL).pathname : undefined

  const handleOnLoad = useCallback(
    (_event: SyntheticEvent<HTMLImageElement>) => {
      setLoaded(true)
      onLoadAction(_event)
    },
    [onLoadAction],
  )

  const aspectRatio = useMemo(() => {
    if (fill || !width || !height) return 'auto'

    return `${Math.round(width / height)}`
  }, [width, height, fill])

  // NOTE: this is used by the browser to determine which image to download at different screen sizes
  const sizes = sizesFromProps
    ? sizesFromProps
    : ['(max-width: 768px) 100vw', '(max-width: 1200px) 50vw', '33vw'].join(', ')

  return (
    <div
      style={{
        aspectRatio,
      }}
      // `fill` images need a positioned parent of their own; otherwise the
      // wrapper stays out of layout.
      className={cn([fill ? 'absolute inset-0' : 'contents', className, loaded && loadedClassName])}
    >
      <NextImage
        alt={alt ?? ''}
        className={cn([
          !fill && 'flex shrink grow basis-full',
          fill && 'absolute inset-0 block size-full object-cover',
          imgClassName,
          loaded && imgLoadedClassName,
        ])}
        fill={fill}
        height={!fill ? (height ?? undefined) : undefined}
        width={!fill ? (width ?? undefined) : undefined}
        onLoad={handleOnLoad}
        placeholder="empty"
        // priority={priority}
        sizes={sizes}
        // a missing src fails in next/image the same way it did before
        src={fixedSrc ?? ''}
        {...otherProps}
      />

      {!revealed && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={cn([
            'animation-duration-[2s] absolute inset-0 size-full',
            loaded && 'animate-fade-out',
          ])}
          tabIndex={-1}
          aria-hidden="true"
          onAnimationEnd={() => setRevealed(true)}
        >
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="20" />
            <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1" result="s" />
            <feFlood x="0" y="0" width="100%" height="100%" />
            <feComposite operator="out" in="s" />
            <feComposite in2="SourceGraphic" />
            <feGaussianBlur stdDeviation="20" />
          </filter>
          <image
            width="100%"
            height="100%"
            x="0"
            y="0"
            preserveAspectRatio="none"
            filter={`url(#${filterId})`}
            href={blurDataURL ?? undefined}
          />
        </svg>
      )}
    </div>
  )
}
