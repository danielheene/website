import type { WebSiteLeaf } from 'schema-dts'

import { toSlideItems } from '@/components/HeroMedia/toSlideItems'
import { GlobalData, GlobalSlug } from '@/types/globals'

import { absoluteUrl, jsonLdIds } from './ids'

/** The site as a `WebSite`, published by the site owner. */
export function generateWebSiteSchema(
  {
    siteName,
    siteURL,
    description: siteDescription,
    fallbackOgBackground,
  }: GlobalData<GlobalSlug['SiteSettings']>,
  siteUrl: string,
): WebSiteLeaf {
  const ids = jsonLdIds(siteUrl)

  const webSite: WebSiteLeaf = {
    '@type': 'WebSite',
    '@id': ids.website,
    name: siteName ?? undefined,
    url: siteURL || siteUrl,
    inLanguage: 'en',
    publisher: {
      '@id': ids.person,
    },
  }

  const description = siteDescription?.replaceAll(/\s+/g, ' ').trim()

  if (description) webSite.description = description

  const image = toSlideItems(fallbackOgBackground, '').find((slide) => slide.kind === 'image')

  if (image?.kind === 'image') {
    webSite.image = {
      '@type': 'ImageObject',
      url: absoluteUrl(image.url, siteUrl),
    }
  }

  return webSite
}
