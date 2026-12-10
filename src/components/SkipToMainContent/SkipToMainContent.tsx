'use client'

import { JSX, type MouseEvent, useCallback } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

interface SkipToMainContentProps {
  targetId: string
}

export const SkipToMainContent = ({ targetId }: SkipToMainContentProps): JSX.Element => {
  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()

      const target = document.getElementById(targetId)

      target?.scrollIntoView({
        behavior: 'smooth',
      })
      // move keyboard focus too, so the next Tab continues inside the main content
      target?.focus({ preventScroll: true })
    },
    [targetId],
  )

  return (
    <Link
      href={`#${targetId}`}
      className={cn(
        'absolute top-0 left-0 z-999 px-12 py-6',
        'bg-background text-primary',
        'font-pp-supply-sans text-3xl font-medium',
        '-translate-y-full transform focus:translate-y-0',
      )}
      onClick={handleClick}
    >
      Skip to main content
    </Link>
  )
}
