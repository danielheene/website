import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { pad } from 'lodash-es'

import {
  FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX,
  META_NAVIGATION_SLUG,
  HEADER_NAVIGATION_SLUG,
} from '@/collections/NavMenus/constants'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { CollectionSlug } from '@/types/collections'
import { NavMenu } from '@/types/payload'

const customLink = (text: string, url: string) => ({
  linkType: 'custom' as const,
  text,
  url,
})

/** Creates the header, footer and meta navigation menus. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const migration = {
    payload,
    req,
  }

  payload.logger.info('')
  payload.logger.info(pad(' Building Initial Navigation Menus ', 50, '-'))

  await Promise.all([
    createNavMenu(migration, {
      slug: HEADER_NAVIGATION_SLUG,
      title: 'Header',
      description: 'Header Navigation',
      entries: [
        customLink('Resume', '/resume'),
        customLink('Blog', '/blog'),
        customLink('About Me', '/about-me'),
      ],
    }),
    createNavMenu(migration, {
      slug: `${FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX}-01`,
      title: 'General',
      description: 'Footer Navigation: General Column',
      entries: [customLink('Home', '/'), customLink('About Me', '/about-me')],
    }),
    createNavMenu(migration, {
      slug: `${FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX}-02`,
      title: 'Blog',
      description: 'Footer Navigation: Blog Column',
      entries: [
        customLink('Featured Posts', '/blog/featured'),
        customLink('All Posts', '/blog'),
        customLink('All Projects', '/blog/projects'),
      ],
    }),
    createNavMenu(migration, {
      slug: `${FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX}-03`,
      title: 'Resume',
      description: 'Footer Navigation: Resume Column',
      entries: [
        customLink('Resume', '/resume'),
        customLink('Download Document', '/resume/latest'),
        customLink('Validate Document', '/resume/validate'),
      ],
    }),
    createNavMenu(migration, {
      slug: META_NAVIGATION_SLUG,
      title: 'Meta Navigation',
      description: 'Meta Navigation',
      entries: [
        customLink('Legal Notice', '/legal-notice'),
        customLink('Privacy Policy', '/privacy-policy'),
        customLink('llms.txt', '/llms.txt'),
      ],
    }),
  ]).catch((error) => {
    payload.logger.error(extractErrorMessage(error))
  })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // a fresh database is reset, not rolled back
}

async function createNavMenu(
  { payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>,
  menu: Pick<NavMenu, 'slug' | 'title' | 'entries' | 'description'>,
): Promise<NavMenu | null> {
  try {
    const createdNavMenu = await payload.create({
      collection: CollectionSlug.NavMenus,
      context: {
        skipRevalidate: true,
      },
      data: {
        ...menu,
        protected: true,
        _status: 'published',
      },
      draft: false,
      req,
    })

    payload.logger.info(`[SUCCESS] creating nav menu: ${menu.title} [${menu.slug}]`)

    return createdNavMenu
  } catch (error) {
    payload.logger.error(`[ERROR] creating nav menu: ${menu.title} [${menu.slug}]`)
    payload.logger.error(extractErrorMessage(error))

    return null
  }
}
