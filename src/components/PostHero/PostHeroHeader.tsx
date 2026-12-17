import type { JSX } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

export type PostHeroTopic = {
  id: string
  slug?: string | null
  title: string
}

export interface PostHeroHeaderProps {
  title: string
  description?: string | null
  /** The post's topics, linked as pills under the description. */
  topics?: PostHeroTopic[]
}

/**
 * The header a blog post lays over its `HeroMedia`: title, description and topics, on a gradient
 * that keeps the text readable over the duotone. The date and reading time sit above the article
 * text (`PostMeta`), where no background can make small type unreadable.
 */
export const PostHeroHeader = ({
  title,
  description,
  topics = [],
}: PostHeroHeaderProps): JSX.Element => (
  <div
    className={cn([
      // follows the theme over its own gradient instead of the hero's white
      'pt-40 pb-16 text-foreground dark:text-white',
      'bg-ease-out-to-t from-background/90 to-transparent dark:from-primary/70',
    ])}
  >
    <div className="container flex flex-col items-center gap-8 text-center">
      <div className="flex w-full max-w-5xl flex-col gap-5">
        <h1 className="font-pp-supply-sans text-[2.5rem] leading-none font-medium text-balance md:text-6xl lg:text-7xl">
          {title}
        </h1>
        {description && (
          <p className="font-pp-frama text-xl leading-[1.3] font-medium tracking-wide text-pretty text-foreground/80">
            {description}
          </p>
        )}
        {topics.length > 0 && (
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {topics.map((topic) => (
              <li key={topic.id}>
                <Link
                  href={`/blog/${topic.slug}`}
                  className="rounded-full border border-foreground/25 bg-foreground/10 px-3 py-1 font-mono text-xs backdrop-blur-sm transition-colors hover:bg-foreground/20"
                >
                  {topic.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  </div>
)
