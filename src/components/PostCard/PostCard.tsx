import type { JSX, ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { format } from 'date-fns'
import { cn, tv, type VariantProps } from 'tailwind-variants'

import { DuoTone } from '@/components/DuoTone'
import { ImageMedia } from '@/components/ImageMedia'
import { Skeleton } from '@/components/Skeleton'

import type { PostCardMedia } from './postCardMedia'

const postCardStyles = tv({
  slots: {
    root: 'group relative isolate block overflow-hidden rounded-lg',
    media: [
      'absolute inset-0 size-full object-cover',
      'transition-transform duration-300 ease-in-out group-hover:scale-110',
    ],
    title: 'font-mono font-medium text-balance',
  },
  variants: {
    variant: {
      // the picture fills the card, date and title sit on brand gradients over it
      overlay: {
        root: 'h-80 bg-primary text-primary-foreground',
        title: 'line-clamp-2 text-2xl leading-8',
      },
      // the picture on top, the title below on the card surface
      compact: {
        root: [
          'flex flex-col border-2 border-border bg-card text-card-foreground',
          'transition-colors hover:border-primary focus-visible:border-primary',
        ],
        title: 'p-4 text-xl leading-snug',
      },
    },
  },
  defaultVariants: {
    variant: 'overlay',
  },
})

export interface PostCardProps extends VariantProps<typeof postCardStyles> {
  href: string
  title: string
  /** ISO date; shown on the `overlay` card. */
  date?: string
  /** A short summary under the title of the `overlay` card, clamped to two lines. */
  excerpt?: ReactNode
  media?: PostCardMedia
  /** The cards in the first screen: their picture loads eagerly as a likely LCP element. */
  eager?: boolean
  /** The level that fits the page's outline: `h2` directly under the page title, `h3` in a section. */
  headingLevel?: 'h2' | 'h3'
  sizes?: string
  className?: string
}

/** A post teaser linking to the post: the blog listing's `overlay` card and the blocks' `compact` one. */
export const PostCard = ({
  href,
  title,
  date,
  excerpt,
  media,
  eager = false,
  headingLevel: Heading = 'h2',
  variant = 'overlay',
  sizes = '(min-width: 768px) 50vw, 100vw',
  className,
}: PostCardProps): JSX.Element => {
  const styles = postCardStyles({ variant })

  const picture = media && (
    <PostCardPicture
      media={media}
      title={title}
      sizes={sizes}
      eager={eager}
      className={styles.media()}
    />
  )

  if (variant === 'compact') {
    return (
      <Link href={href} data-reveal-item className={styles.root({ className })}>
        {picture && <div className="relative aspect-video w-full overflow-hidden">{picture}</div>}
        <Heading className={styles.title()}>{title}</Heading>
      </Link>
    )
  }

  return (
    <Link href={href} data-reveal-item className={styles.root({ className })}>
      {picture && (
        <DuoTone contained className="absolute inset-0">
          {picture}
        </DuoTone>
      )}
      <div className="absolute inset-0 flex flex-col justify-between bg-primary/15">
        {date && (
          <time
            dateTime={date}
            className={cn([
              'block px-6 pt-3 pb-10 text-right font-mono text-sm',
              'bg-ease-out-to-b from-primary/85 to-transparent',
            ])}
          >
            {format(date, 'MMMM d, yyyy')}
          </time>
        )}
        <div className="mt-auto bg-ease-out-to-t from-primary/95 to-transparent px-6 pt-16 pb-4">
          <Heading className={cn([styles.title(), 'h-[lh2]'])}>{title}</Heading>
          {excerpt && (
            <div className="mt-1 line-clamp-2 text-sm text-primary-foreground/80">{excerpt}</div>
          )}
        </div>
      </div>
    </Link>
  )
}

export type PostCardPictureProps = {
  media: PostCardMedia
  title: string
  sizes: string
  eager: boolean
  className: string
}

/** A card's picture: a static asset through `next/image`, an uploaded image through `ImageMedia`. */
export const PostCardPicture = ({
  media,
  title,
  sizes,
  eager,
  className,
}: PostCardPictureProps) => {
  const loading = eager ? 'eager' : 'lazy'

  if (media.kind === 'static') {
    return (
      <Image src={media.src} alt="" fill sizes={sizes} loading={loading} className={className} />
    )
  }

  return (
    <ImageMedia
      url={media.url}
      alt={media.alt || title}
      blurDataURL={media.blurDataURL}
      fill
      sizes={sizes}
      loading={loading}
      imgClassName={className}
    />
  )
}

/** Holds a card's place while the listing streams in: same size and radius as the card. */
export const PostCardSkeleton = ({
  variant = 'overlay',
  className,
}: Pick<PostCardProps, 'variant' | 'className'>): JSX.Element => (
  <Skeleton
    aria-hidden
    className={cn([
      'rounded-lg',
      variant === 'compact' ? 'aspect-video min-h-48' : 'h-80',
      className,
    ])}
  />
)
