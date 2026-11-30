import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { pad } from 'lodash-es'

import {
  FOOTER_NAVIGATION_COLUMN_SLUG_PREFIX,
  META_NAVIGATION_SLUG,
  HEADER_NAVIGATION_SLUG,
} from '@/collections/NavMenus/constants'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { root, paragraph, text, heading, list, link } from '@/lib/seed/lexical'
import { BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'
import { NavMenu, Page } from '@/types/payload'

const blockNode = (blockType: string) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: {
    blockType,
    blockName: '',
  },
})

type ResumeSection = {
  blockType: string
  title: string
  caption: ReturnType<typeof root> | null
}

const caption = (value: string) => root([paragraph([text(value)])])

// oxlint-disable-next-line no-unused-vars
const pageLink = (page: Page) => ({
  linkType: 'internal' as const,
  text: page.title,
  doc: {
    relationTo: CollectionSlug.Pages,
    value: page.id,
  },
})

const customLink = (text: string, url: string) => ({
  linkType: 'custom' as const,
  text,
  url,
})

const asPageField = <T>(value: ResumeSection[] | ReturnType<typeof root>): T => value as T

export async function up({ payload, req, session: _session }: MigrateUpArgs): Promise<void> {
  const migration = {
    payload,
    req,
  }

  const printSectionHeader = (value: string) => {
    payload.logger.info('')
    payload.logger.info(pad(` ${value} `, 50, '-'))
  }

  printSectionHeader('Building Initial Pages')

  const pageSlugs = await Promise.all([
    createPage(migration, {
      slug: 'home',
      title: 'Home',
      layout: 'sections',
      sections: [
        {
          blockType: BlockSlug.ResumeFeatureCards,
          blockName: '',
        },
      ],
    }),
    createPage(migration, {
      slug: 'about-me',
      title: 'About Me',
      layout: 'richText',
    }),
    createPage(migration, {
      slug: 'resume',
      title: 'Resume',
      layout: 'sections',
      sections: asPageField<Page['sections']>([
        {
          blockType: BlockSlug.ResumeAboutMe,
          title: 'About Me',
          caption: caption('A short introduction: who I am, what I work on and what drives me.'),
        },
        {
          blockType: BlockSlug.ResumeExperience,
          title: 'Experience',
          caption: caption('The positions I have held, with the skills each of them sharpened.'),
        },
        {
          blockType: BlockSlug.ResumeProjects,
          title: 'Projects',
          caption: caption(
            'A selection of projects I have built or shaped, and the stack behind each.',
          ),
        },
        {
          blockType: BlockSlug.ResumeCustomers,
          title: 'Customers',
          caption: caption('Companies and teams I have had the pleasure to work with.'),
        },
        {
          blockType: BlockSlug.ResumeContact,
          title: 'Contact',
          caption: caption(
            'Have a project in mind, a role to fill or just a question? Send me a message, or reach out directly by mail or phone.',
          ),
        },
        {
          blockType: BlockSlug.ResumeDownloads,
          title: 'Downloads',
          caption: caption(
            'Take the résumé with you as a PDF, in English or German. Each file carries a checksum you can verify.',
          ),
        },
      ]),
    }),
    createPage(migration, {
      slug: 'legal-notice',
      title: 'Legal Notice',
      layout: 'richText',
      richText: asPageField<Page['richText']>(
        root([
          heading('Publisher Information'),
          blockNode(BlockSlug.LegalPublisherInformation),
          heading('Attributions / Resource Credits'),
          heading('Media Resources', 'h3'),
          blockNode(BlockSlug.LegalAttributions),
          heading('Fonts', 'h3'),
          list(
            [
              [text('PP Frama ', 1), link('(Pangram Pangram)', 'https://pangrampangram.com')],
              [text('PP Frama Text ', 1), link('(Pangram Pangram)', 'https://pangrampangram.com')],
              [text('PP Supply Mono ', 1), link('(Pangram Pangram)', 'https://pangrampangram.com')],
              [text('PP Supply Sans ', 1), link('(Pangram Pangram)', 'https://pangrampangram.com')],
            ],
            'bullet',
          ),
        ]),
      ),
    }),
    createPage(migration, {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      layout: 'richText',
    }),
  ])
    .then((pages) => pages.filter((page) => page !== null))
    .then((pages) => pages.map((page) => page.slug))

  try {
    await payload.db.updateMany({
      collection: CollectionSlug.Pages,
      data: {
        protected: true,
      },
      where: {
        slug: {
          in: pageSlugs,
        },
      },
    })
    payload.logger.info(
      `set pages ${pageSlugs.map((slug) => `'/${slug}'`).join(', ')} to protected`,
    )
  } catch (error) {
    payload.logger.error(
      `failed to set pages ${pageSlugs.map((slug) => `'/${slug}'`).join(', ')} to protected`,
    )
    payload.logger.error(extractErrorMessage(error))
  }

  printSectionHeader('Building Initial Navigation Menus')

  const navMenuSlugs = await Promise.all([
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
  ])
    .then((navMenus) => navMenus.filter((navMenu) => navMenu !== null))
    .then((navMenus) => navMenus.map((navMenu) => navMenu.slug))

  try {
    await payload.db.updateMany({
      collection: CollectionSlug.NavMenus,
      data: {
        protected: true,
      },
      where: {
        slug: {
          in: navMenuSlugs,
        },
      },
    })
    payload.logger.info(
      `set nav menus ${navMenuSlugs.map((slug) => `'${slug}'`).join(', ')} to protected`,
    )
  } catch (error) {
    payload.logger.error(
      `failed to set nav menus ${navMenuSlugs.map((slug) => `'${slug}'`).join(', ')} to protected`,
    )
    payload.logger.error(extractErrorMessage(error))
  }
}

export async function down({
  payload: _payload,
  req: _req,
  session: _session,
}: MigrateDownArgs): Promise<void> {
  // Migration code
}

async function createPage(
  { payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>,
  page: Pick<Page, 'slug' | 'title' | 'layout' | 'sections' | 'richText'>,
): Promise<Page | null> {
  try {
    const createdPage = await payload.create({
      collection: CollectionSlug.Pages,
      context: {
        skipRevalidate: true,
      },
      data: {
        ...page,
        protected: true,
        _status: 'published' as const,
      },
      draft: false,
      req,
    })

    payload.logger.info(`[SUCCESS] creating page: ${page.title} [${page.slug}]`)

    return createdPage
  } catch (error) {
    payload.logger.error(`[ERROR] creating page: ${page.title} [${page.slug}]`)
    payload.logger.error(extractErrorMessage(error))

    return null
  }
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
