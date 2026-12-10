'use client'

import { cn } from 'tailwind-variants'

import { Headline } from '@/components/Headline'
import { ImageMedia } from '@/components/ImageMedia'
import { Reveal } from '@/components/Reveal'
import RichText from '@/components/RichText'
import { SectionContainer } from '@/components/SectionContainer'
import type { BlockAnchors } from '@/lib/extractHeadings'
import type { ReducedToBilingualLanguage } from '@/lib/i18n'
import { ResolvedRelations } from '@/lib/resolveRelation'
import { ResumeAboutMeBlock } from '@/types/payload'

type ResumeAboutMeBlockClientRendererProps = Omit<
  ReducedToBilingualLanguage<ResumeAboutMeBlock>,
  'title' | 'portrait'
> &
  BlockAnchors & {
    title: string
    portrait: ResolvedRelations<ResumeAboutMeBlock['portrait']>
  }

export const ResumeAboutMeBlockClientRenderer = ({
  anchorId,
  blockType: _blockType,
  caption,
  portrait,
  title,
}: ResumeAboutMeBlockClientRendererProps) => (
  <SectionContainer id={anchorId} title={title} variant="default">
    <div className="container grid min-h-screen grid-cols-12">
      <Reveal className="order-2 col-span-10 col-start-2 lg:order-1 lg:col-span-5 lg:col-start-1">
        {portrait && (
          <div data-reveal-item>
            <ImageMedia
              url={portrait.value.url}
              alt={portrait.value.alt}
              height={portrait.value.height}
              width={portrait.value.width}
              className="mt-20 -mb-20 h-auto w-full object-bottom md:mt-32 md:-mb-32 lg:mt-40 lg:-mb-40"
              imgClassName="object-bottom"
              sizes="50vw"
            />
          </div>
        )}
      </Reveal>
      <Reveal
        className={cn(
          'col-span-10 col-start-2 mb-32 lg:col-span-5 lg:col-start-7 lg:py-32',
          'lg:sticky lg:top-0',
          'flex flex-col gap-12',
        )}
      >
        {title && (
          <Headline variant="section" data-reveal-item>
            {title}
          </Headline>
        )}
        {caption && (
          <div data-reveal-item>
            <RichText className="text-inherit" data={caption} enableGutter={false} />
          </div>
        )}
      </Reveal>
    </div>
  </SectionContainer>
)
