import Link from 'next/link'

import { cn } from 'tailwind-variants'

import { Logo } from '@/components/Logo'
import { ServiceStatus } from '@/components/ServiceStatus'

import { FooterLegalLinks } from './FooterLegalLinks'
import { FooterNavGroups } from './FooterNavGroups'
import { FooterSocialLinks } from './FooterSocialLinks'
import { FooterThemeSwitch } from './FooterThemeSwitch'

/** Each part loads its own data (menus, contact links, live status) behind its own Suspense boundary. */
export const Footer = () => {
  return (
    <footer
      className={cn([
        'transition-constants bg-background text-foreground',
        '[--footer-header-height:24px] md:[--footer-header-height:30px] lg:[--footer-header-height:36px]',
        '[--footer-header-gap:12px] md:[--footer-header-gap:16px] lg:[--footer-header-gap:20px]',
      ])}
    >
      <section className="container before:my-12 before:block before:h-px before:bg-foreground/50 md:before:my-20">
        <div className="flex flex-col-reverse items-center gap-8 md:flex-row md:justify-between">
          <Link href="/">
            <Logo variant="inline" className="h-6 md:h-8 lg:h-10" />
          </Link>
          <FooterThemeSwitch />
        </div>
        <div className="relative mt-12 grid grid-cols-12 gap-x-4 gap-y-12 md:mt-16 lg:gap-x-6 xl:gap-x-8">
          <div className="col-span-12 flex flex-col gap-8 2xl:col-span-6">
            <FooterSocialLinks />
          </div>
          <div className="col-span-12 flex flex-col gap-8 2xl:col-span-6">
            <FooterNavGroups className="w-full" />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-6 border-t py-8 md:mt-16 md:flex-row md:justify-between">
          <ServiceStatus className="md:mr-auto" />
          <FooterLegalLinks className="md:ml-auto" />
        </div>
      </section>
    </footer>
  )
}
