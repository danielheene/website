import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { FOOTER_META_NAV_SLUG } from '@/collections/NavMenus/constants'
import { applyPageFixtures } from '@/lib/seed/fixtures'
import { CollectionSlug } from '@/types/collections'
import { GlobalSlug } from '@/types/globals'
import { NavMenu, Page } from '@/types/payload'

export async function up({ payload, req, session: _session }: MigrateUpArgs): Promise<void> {
  const migration = {
    payload,
    req,
  }

  const homePage = await createOrUpdatePage(migration, {
    slug: 'home',
    title: 'Home',
    layout: 'sections',
  })

  const aboutMePage = await createOrUpdatePage(migration, {
    slug: 'about-me',
    title: 'About Me',
    layout: 'sections',
  })

  const resumePage = await createOrUpdatePage(migration, {
    slug: 'resume',
    title: 'Resume',
    layout: 'sections',
  })

  const legalNoticePage = await createOrUpdatePage(migration, {
    slug: 'legal-notice',
    title: 'Legal Notice',
    layout: 'richText',
  })

  const privacyPolicyPage = await createOrUpdatePage(migration, {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    layout: 'richText',
  })

  await payload.db.updateGlobal({
    slug: GlobalSlug.SiteSettings,
    data: {
      header: {
        mainNavigation: {
          entries: [
            {
              linkType: 'internal',
              text: resumePage.title,
              doc: {
                relationTo: CollectionSlug.Pages,
                value: resumePage.id,
              },
            },
            {
              linkType: 'internal',
              text: aboutMePage.title,
              doc: {
                relationTo: CollectionSlug.Pages,
                value: aboutMePage.id,
              },
            },
          ],
        },
      },
    },
  })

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

  await createNavMenuIfMissing(migration, {
    slug: 'footer-column-01',
    title: 'General',
    entries: [pageLink(homePage), pageLink(aboutMePage)],
  })

  await createNavMenuIfMissing(migration, {
    slug: 'footer-column-02',
    title: 'Blog',
    entries: [customLink('All Posts', '/blog'), customLink('All Topics', '/blog/all-topics')],
  })

  await createNavMenuIfMissing(migration, {
    slug: 'footer-column-03',
    title: 'Resume',
    entries: [pageLink(resumePage), customLink('Download PDF', '/resume/latest')],
  })

  await createNavMenuIfMissing(migration, {
    slug: FOOTER_META_NAV_SLUG,
    title: 'Meta Navigation',
    entries: [
      pageLink(legalNoticePage),
      pageLink(privacyPolicyPage),
      customLink('llms.txt', '/llms.txt'),
    ],
  })

  await applyPageFixtures({
    payload,
    req,
  })
}

export async function down({
  payload: _payload,
  req: _req,
  session: _session,
}: MigrateDownArgs): Promise<void> {
  // Migration code
}

async function createOrUpdatePage(
  { payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>,
  page: Pick<Page, 'slug' | 'title' | 'layout'>,
): Promise<Page> {
  const where = {
    slug: {
      equals: page.slug,
    },
  }

  const data = {
    ...page,
    protected: true,
    _status: 'published' as const,
  }

  // No Next context in the migrate CLI to revalidate from.
  const context = {
    skipRevalidate: true,
  }

  const { totalDocs } = await payload.count({
    collection: CollectionSlug.Pages,
    req,
    where,
  })

  if (!totalDocs) {
    return payload.create({
      collection: CollectionSlug.Pages,
      context,
      data,
      draft: false,
      req,
    })
  }

  const {
    docs: [updated],
  } = await payload.update({
    collection: CollectionSlug.Pages,
    context,
    data,
    draft: false,
    req,
    where,
  })

  return updated
}

/** Creates a published menu unless one with its slug exists; an existing menu stays as edited. */
async function createNavMenuIfMissing(
  { payload, req }: Pick<MigrateUpArgs, 'payload' | 'req'>,
  menu: Pick<NavMenu, 'slug' | 'title' | 'entries'>,
): Promise<void> {
  const { totalDocs } = await payload.count({
    collection: CollectionSlug.NavMenus,
    req,
    where: {
      slug: {
        equals: menu.slug,
      },
    },
  })

  if (totalDocs) return

  await payload.create({
    collection: CollectionSlug.NavMenus,
    // No Next context in the migrate CLI to revalidate from.
    context: {
      skipRevalidate: true,
    },
    // protected: the footer finds its menus by slug, so the slug must not change
    data: {
      ...menu,
      protected: true,
      _status: 'published',
    },
    draft: false,
    req,
  })
}
