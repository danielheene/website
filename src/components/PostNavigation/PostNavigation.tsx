import type { JSX } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { DuoTone } from '@/components/DuoTone'
import { Icon } from '@/components/Icon'
import { PostCardPicture, type PostCardMedia } from '@/components/PostCard'

export type PostNavigationLink = {
  href: string
  title: string
  media?: PostCardMedia
}

export interface PostNavigationProps {
  previous?: PostNavigationLink
  next?: PostNavigationLink
  /** The landmark's name; set a distinct one when a page holds more than one navigation. */
  label?: string
  className?: string
}

const CTA = {
  previous: 'Read previous article',
  next: 'Read next article',
} as const

type ArticleButtonProps = PostNavigationLink & {
  direction: keyof typeof CTA
}

const ArticleButton = ({ direction, href, title, media }: ArticleButtonProps) => (
  <Link
    href={href}
    rel={direction === 'previous' ? 'prev' : 'next'}
    className={cn([
      'group relative isolate flex min-h-40 basis-1/2 overflow-hidden rounded-lg p-6',
      'bg-primary text-primary-foreground no-underline!',
      direction === 'next' && 'ml-auto justify-end text-right',
    ])}
  >
    {media && (
      <DuoTone contained className="absolute inset-0 -z-10">
        <PostCardPicture
          media={media}
          title={title}
          sizes="(min-width: 768px) 50vw, 100vw"
          eager={false}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </DuoTone>
    )}
    {/* keeps the text readable over a light picture */}
    <div
      aria-hidden
      className={cn([
        'absolute inset-0 -z-10 from-primary/90 to-primary/20',
        direction === 'previous' ? 'bg-linear-to-r' : 'bg-linear-to-l',
      ])}
    />
    <span
      className={cn([
        'mt-auto flex flex-col gap-1',
        direction === 'next' ? 'items-end' : 'items-start',
      ])}
    >
      <span className="flex items-center gap-1.5 font-mono text-sm uppercase">
        {direction === 'previous' && (
          <Icon
            name="material-symbols:arrow-back"
            className="size-4 transition-transform group-hover:-translate-x-1"
          />
        )}
        {CTA[direction]}
        {direction === 'next' && (
          <Icon
            name="material-symbols:arrow-forward"
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        )}
      </span>
      <span className="line-clamp-2 font-mono text-xl leading-snug font-medium text-balance">
        {title}
      </span>
    </span>
  </Link>
)

/**
 * Links to the previous and the next article of a series, each half the width of its container,
 * over that article's hero. Either one may be missing; the next article stays on the right.
 */
export const PostNavigation = ({
  previous,
  next,
  label = 'More articles',
  className,
}: PostNavigationProps): JSX.Element | null => {
  if (!previous && !next) return null

  return (
    <nav aria-label={label} className={cn(['not-prose flex gap-4', className])}>
      {previous && <ArticleButton direction="previous" {...previous} />}
      {next && <ArticleButton direction="next" {...next} />}
    </nav>
  )
}
