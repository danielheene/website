import type { JSX, ReactNode } from 'react'
import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { Logo } from '@/components/Logo'

export interface SiteFooterProps {
  /** Contact links (`FooterSocialLinks`). */
  socialLinks?: ReactNode
  /** The menu columns (`FooterNavGroups`). */
  navGroups?: ReactNode
  /** The live status badge (`ServiceStatus`). */
  status?: ReactNode
  /** The legal links (`FooterMetaNavigation`). */
  metaNavigation?: ReactNode
  /** The theme switch (`FooterThemeSwitch`). */
  themeSwitch?: ReactNode
}

/** The page footer's layout; each slot brings its own data, so the footer itself loads nothing. */
export const SiteFooter = ({
  socialLinks,
  navGroups,
  status,
  metaNavigation,
  themeSwitch,
}: SiteFooterProps): JSX.Element => (
  <footer
    className={cn([
      'transition-constants w-screen bg-background text-foreground',
      '[--footer-header-height:24px] md:[--footer-header-height:30px] lg:[--footer-header-height:36px]',
      '[--footer-header-gap:12px] md:[--footer-header-gap:16px] lg:[--footer-header-gap:20px]',
    ])}
  >
    <section className="container before:my-12 before:block before:h-px before:bg-foreground/50 md:before:my-20">
      <div className="flex flex-col-reverse items-center gap-8 md:flex-row md:justify-between">
        <Link href="/" aria-label="Home">
          <Logo variant="inline" className="h-6 md:h-8 lg:h-10" />
        </Link>
        {themeSwitch}
      </div>

      <div className="mt-12 flex flex-col gap-6 md:flex-row md:items-center md:gap-8 lg:gap-10">
        {socialLinks}
        {navGroups}
      </div>

      <div className="mt-12 flex flex-col items-center gap-6 border-t py-8 md:mt-16 md:flex-row md:justify-between">
        {status}
        {metaNavigation}
      </div>
    </section>
  </footer>
)
