import { ReactNode } from 'react'

import { cn } from 'tailwind-variants'

import { DuoTone } from '@/components/DuoTone'
import { ImageMedia } from '@/components/ImageMedia'

import { HeroCarousel } from './HeroCarousel'
import { HeroVideoPlayer } from './HeroVideoPlayer'
import { ShaderHeroBackground } from './ShaderHeroBackground'
import { toSlideItems } from './toSlideItems'

export interface HeroMediaProps {
  /** The whole `hero.slides` array value: `{ slideType, media, shader }[]`. */
  slides: unknown
  /** Falls back to this when an asset carries no alt text of its own. */
  fallbackAlt?: string
  /**
   * Where the overlaid `children` sit. Page and post heroes hang their titles
   * off the bottom edge; a standalone screen like 404 centres instead.
   */
  align?: 'bottom' | 'center'
  className?: string
  children?: ReactNode
}

/**
 * Full-bleed hero visual: one slide rendered directly, or a cross-fading
 * carousel of several — each slide an image, a video, or a live shader
 * background — under the brand duotone treatment.
 *
 * `children` render above the visual — that is where the headline, topics and
 * meta go.
 */
export const HeroMedia = ({
  slides,
  fallbackAlt = '',
  align = 'bottom',
  className,
  children,
}: HeroMediaProps) => {
  const items = toSlideItems(slides, fallbackAlt)
  const hasVisual = items.length > 0

  return (
    <section
      // turns the overlaid site header white (see `#header` in frontend.css)
      data-header-backdrop
      className={cn(
        // Fills the first desktop screen without trapping short viewports.
        'relative flex min-h-svh w-full flex-col overflow-hidden',
        align === 'center' ? 'justify-center' : 'justify-end',
        // without media the hero is a plain brand surface, so its white text still reads
        !hasVisual && 'bg-primary',
        className,
      )}
    >
      {hasVisual && (
        <DuoTone contained className="absolute inset-0">
          {items.length > 1 ? (
            <HeroCarousel items={items} />
          ) : items[0].kind === 'image' ? (
            <ImageMedia
              alt={items[0].alt}
              blurDataURL={items[0].blurDataURL}
              className="object-cover"
              fill
              preload
              sizes="100vw"
              url={items[0].url}
            />
          ) : items[0].kind === 'video' ? (
            <HeroVideoPlayer
              blurDataURL={items[0].blurDataURL}
              loop
              poster={items[0].poster}
              src={items[0].url}
            />
          ) : (
            <ShaderHeroBackground
              className="absolute inset-0 size-full"
              presetKey={items[0].presetKey}
            />
          )}
        </DuoTone>
      )}

      {/*{hasVisual && (*/}
      {/*  // Keeps the white header readable over bright patches of the media.*/}
      {/*  <div*/}
      {/*    aria-hidden*/}
      {/*    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-60 bg-ease-to-b from-primary/70 to-transparent"*/}
      {/*  />*/}
      {/*)}*/}

      {/* The visual is always the blue duotone or the brand surface, so text on it is white in both themes. */}
      {children && (
        <div className="relative z-30 w-full [--color-foreground:var(--color-white)]">
          {children}
        </div>
      )}
    </section>
  )
}
