import type { ReactNode } from 'react'

import { cn } from 'tailwind-variants'

import { LOGO_INLINE } from '@/components/Logo/logoPaths'

import { OG_SIZE } from '../constants'
import { FRAMA, LOGO_HEIGHT, LOGO_SRC, MONO, PRIMARY, SANS, titleSize } from './theme'

export interface OgTopic {
  title: string
  /** The post's primary topic, set apart from the rest. */
  primary?: boolean
}

export interface OgCardProps {
  title: string
  /** The site's address, top right. */
  siteUrl: string
  /** The page's meta description, under the title in at most two lines. */
  description?: string | null
  /** A small label above the title, e.g. "Resume". Ignored when `topics` are given. */
  eyebrow?: string
  /** Rendered as badges above the title. */
  topics?: OgTopic[]
  /** Absolute URL of the still behind the duotone; brand blue alone without one. */
  background?: string
  /** Shown right of the text, vertically centred: a portrait, a document page, a screenshot. */
  aside?: ReactNode
}

/** Width of the column `aside` gets; the text keeps the rest. */
export const OG_ASIDE_WIDTH = 420

/**
 * The shared Open Graph card: the background in the site's duotone (greyscale lightened with
 * brand blue, like `DuoTone`), the logo and site address on top, and the title with its label or
 * topics at the bottom. Plain elements styled through `tw`, so Takumi renders it in Node (the
 * image route) and in the browser (Storybook).
 */
export const OgCard = ({
  title,
  siteUrl,
  description,
  eyebrow,
  topics = [],
  background,
  aside,
}: OgCardProps) => (
  <div
    tw="relative flex h-full w-full flex-col justify-between p-16 text-white"
    style={{
      ...OG_SIZE,
      backgroundColor: PRIMARY,
      fontFamily: SANS,
    }}
  >
    {background && (
      // oxlint-disable-next-line nextjs/no-img-element -- Takumi renders plain elements, not next/image
      <img
        alt=""
        src={background}
        tw="absolute inset-0 h-full w-full object-cover"
        style={{
          filter: 'grayscale(100%)',
        }}
      />
    )}
    <div
      tw="absolute inset-0"
      style={{
        backgroundColor: PRIMARY,
        mixBlendMode: 'lighten',
      }}
    />
    {/* Brand-blue scrims keep the white logo and title readable on bright areas. */}
    <div
      tw="absolute inset-x-0 top-0 h-56"
      style={{
        backgroundImage: `linear-gradient(to bottom, ${PRIMARY}b3, ${PRIMARY}00)`,
      }}
    />
    <div
      tw="absolute inset-x-0 bottom-0 h-96"
      style={{
        backgroundImage: `linear-gradient(to top, ${PRIMARY}e6, ${PRIMARY}00)`,
      }}
    />

    {aside && (
      <div
        tw="absolute top-0 right-16 bottom-0 flex items-center justify-center"
        style={{ width: OG_ASIDE_WIDTH }}
      >
        {aside}
      </div>
    )}

    <div tw="relative flex items-center justify-between">
      {/* oxlint-disable-next-line nextjs/no-img-element -- Takumi renders plain elements, not next/image */}
      <img
        alt=""
        src={LOGO_SRC}
        style={{
          height: LOGO_HEIGHT,
          width: (LOGO_HEIGHT * LOGO_INLINE.width) / LOGO_INLINE.height,
        }}
      />
      {!aside && (
        <span tw="text-2xl" style={{ fontFamily: MONO }}>
          {siteUrl}
        </span>
      )}
    </div>

    <div
      tw="relative flex flex-col items-start"
      style={aside ? { maxWidth: OG_SIZE.width - OG_ASIDE_WIDTH - 64 * 3 } : undefined}
    >
      {topics.length > 0 ? (
        <div tw="mb-6 flex flex-wrap gap-3">
          {topics.map(({ title: topic, primary }) => (
            <span
              key={topic}
              tw={cn([
                'border-2 border-white px-4 py-1.5 text-xl uppercase',
                primary ? 'bg-white' : 'bg-transparent',
              ])}
              style={{
                fontFamily: MONO,
                color: primary ? PRIMARY : '#fff',
              }}
            >
              {topic}
            </span>
          ))}
        </div>
      ) : (
        eyebrow && (
          <span tw="mb-5 text-2xl uppercase" style={{ fontFamily: MONO }}>
            {eyebrow}
          </span>
        )
      )}
      <h1
        tw="m-0 max-w-5xl"
        style={{
          fontSize: titleSize(title, Boolean(aside)),
          lineHeight: 1.1,
          fontWeight: 500,
          lineClamp: 3,
        }}
      >
        {title}
      </h1>
      {description && (
        <p
          tw="m-0 mt-5 max-w-4xl text-[26px]"
          style={{
            fontFamily: FRAMA,
            lineHeight: 1.35,
            lineClamp: aside ? 3 : 2,
            opacity: 0.9,
          }}
        >
          {description}
        </p>
      )}
      {aside && (
        <span tw="mt-6 text-xl" style={{ fontFamily: MONO, opacity: 0.8 }}>
          {siteUrl}
        </span>
      )}
    </div>
  </div>
)
