'use client'

import type { JSX, FunctionComponent } from 'react'
import Link from 'next/link'

import dedent from 'dedent'
import { cn } from 'tailwind-variants'
import { useIntersectionObserver } from 'usehooks-ts'

import {
  FileUploadDropzone,
  PdfFileStack,
  ResponsiveBreakpoints,
  LiniqoIllustrationProps,
} from '@/blocks/ResumeFeatureCardsBlock/Renderer/illustrations'
import { Button } from '@/components/Button'
import { Reveal } from '@/components/Reveal'
import type { ResumeFeatureCardsBlock } from '@/types/payload'

const RESUME_FEATURE_CARDS: ResumeFeatureCardProps[] = [
  {
    href: '/resume',
    className: 'col-span-1 xl:col-span-2',
    headline: 'Resume',
    text: dedent`
      You are interested in my work experience? Or would you like to know what I've done before?

      Here you'll find my current resume in a web version. If you find it interesting, you can download it or contact me afterward.
    `,
    button: 'Show Resume Page',
    Illustration: ResponsiveBreakpoints,
  },
  {
    href: '/resume/latest',
    className: 'col-span-1',
    headline: 'Download Resume',
    text: dedent`
      Would you prefer to have my resume as a document—to print it, forward it, or for some other reason?

      You can download the latest version in German or English here.
    `,
    button: 'Dowload Latest Resume',
    Illustration: PdfFileStack,
  },
  {
    href: '/resume/validate',
    className: 'col-span-1',
    headline: 'Validate Resume',
    text: dedent`
      You received a resume that supposedly came from me?

      Use my resume validator to make sure it hasn't been altered and is really from me.
    `,
    button: 'Validate Resume File',
    Illustration: FileUploadDropzone,
  },
]

type ResumeFeatureCardsBlockRendererProps = Partial<ResumeFeatureCardsBlock> & {
  className?: string
  /** A page section in its own container; inside rich text the column sets the width. */
  contained?: boolean
}

export const ResumeFeatureCardsBlockRenderer = ({
  className,
  contained = true,
}: ResumeFeatureCardsBlockRendererProps): JSX.Element | null => {
  return (
    <section
      className={cn([contained ? 'container py-16 sm:py-20' : 'not-prose my-10', className])}
    >
      <Reveal className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {RESUME_FEATURE_CARDS.map((card) => (
          <ResumeFeatureCard key={card.href} {...card} />
        ))}
      </Reveal>
    </section>
  )
}

interface ResumeFeatureCardProps {
  href: string
  className: string
  headline: string
  text: string
  button: string
  Illustration: FunctionComponent<LiniqoIllustrationProps>
}

export const ResumeFeatureCard = ({
  href,
  className,
  headline,
  text,
  button,
  Illustration,
}: ResumeFeatureCardProps) => {
  const { isIntersecting, ref } = useIntersectionObserver({
    rootMargin: '0px 0px -25% 0px',
    threshold: 0.5,
    freezeOnceVisible: true,
  })

  return (
    <Link
      ref={ref}
      href={href}
      className={cn([
        'group relative isolate rounded-2xl p-10 xl:min-h-[40vh]',
        'flex flex-col gap-6 overflow-hidden xl:flex-row',
        'bg-linear-to-tr from-primary-500 to-primary-700 text-white',
        className,
      ])}
      data-reveal-item
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-35 mix-blend-saturation"
      />

      <div className="flex w-full shrink-0 grow-0 flex-col gap-6 xl:w-1/2 xl:max-w-xl">
        <h3 className="font-mono text-3xl leading-[1.1] font-medium text-balance whitespace-pre-line">
          {headline}
        </h3>
        <p className="text-base text-pretty whitespace-pre-line">{text}</p>
        <Button variant="inverse" className={cn(['mt-2 self-start'])} asChild>
          <span>{button}</span>
        </Button>
      </div>
      <div className="relative m-auto aspect-1-1 h-auto max-h-72 w-2/3 max-w-72 shrink-0 grow-0 xl:mr-0 xl:h-full xl:w-auto">
        {isIntersecting && (
          <Illustration
            animation="float"
            className="absolute right-0 bottom-0 size-auto max-h-full max-w-full"
          />
        )}
      </div>
    </Link>
  )
}
