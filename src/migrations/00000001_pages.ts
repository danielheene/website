import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { pad } from 'lodash-es'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { root, paragraph, text, heading, list, link } from '@/lib/seed/lexical'
import { BlockSlug } from '@/types/blocks'
import { CollectionSlug } from '@/types/collections'
import { Page } from '@/types/payload'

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
  // About Me stores its caption per language (`bilingualCaption`)
  caption:
    | ReturnType<typeof root>
    | { en: ReturnType<typeof root>; de: ReturnType<typeof root> }
    | null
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

// SAFETY: the seed builders produce the JSON the page fields store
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

  /**
   * BUILDING INITIAL PAGES
   */
  printSectionHeader('Building Initial Pages')

  await Promise.all([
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
          caption: {
            en: caption('A short introduction: who I am, what I work on and what drives me.'),
            de: caption(
              'Eine kurze Vorstellung: wer ich bin, woran ich arbeite und was mich antreibt.',
            ),
          },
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
  ]).catch((error) => {
    payload.logger.error(extractErrorMessage(error))
  })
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
