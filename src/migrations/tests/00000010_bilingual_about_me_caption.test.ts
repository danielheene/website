import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { describe, expect, it, vi } from 'vitest'

import { down, up } from '../00000010_bilingual_about_me_caption'

const caption = { root: { type: 'root', children: [{ type: 'paragraph', children: [] }] } }
const session = { id: 'session' }
const req = { id: 'req' }

const collection = (docs: unknown[]) => ({
  find: vi.fn(() => ({ toArray: () => Promise.resolve(docs) })),
  updateOne: vi.fn(),
})

const run = async (direction: 'up' | 'down', pageDocs: unknown[], versionDocs: unknown[] = []) => {
  const pages = collection(pageDocs)
  const versions = collection(versionDocs)
  const queue = vi.fn()

  const args = {
    payload: {
      db: {
        collections: { pages: { collection: pages } },
        versions: { pages: { collection: versions } },
      },
      jobs: { queue },
      logger: { info: vi.fn() },
    },
    req,
    session,
  }

  // SAFETY: the migration only uses the members stubbed above
  await (direction === 'up'
    ? up(args as unknown as MigrateUpArgs)
    : down(args as unknown as MigrateDownArgs))

  return { pages, versions, queue }
}

describe('00000010_bilingual_about_me_caption', () => {
  it('moves a single-language About Me caption to English and queues the German translation', async () => {
    const { pages, queue } = await run('up', [
      {
        _id: 'page-1',
        sections: [
          { blockType: 'ResumeHeroBlock', caption },
          { blockType: 'ResumeAboutMeBlock', caption },
        ],
      },
    ])

    expect(pages.updateOne).toHaveBeenCalledWith(
      { _id: 'page-1' },
      { $set: { 'sections.1.caption': { en: caption, de: null } } },
      { session },
    )
    expect(queue).toHaveBeenCalledWith(
      expect.objectContaining({
        task: 'autoTranslateBilingualField',
        input: expect.objectContaining({
          collectionSlug: 'pages',
          docId: 'page-1',
          path: 'sections.1.caption',
          sourceLanguage: 'en',
          targetLanguage: 'de',
          sourceValue: caption,
        }),
        req,
      }),
    )
  })

  it('reshapes versions without queueing translations for them', async () => {
    const { versions, queue } = await run(
      'up',
      [],
      [{ _id: 'v-1', version: { sections: [{ blockType: 'ResumeAboutMeBlock', caption }] } }],
    )

    expect(versions.updateOne).toHaveBeenCalledWith(
      { _id: 'v-1' },
      { $set: { 'version.sections.0.caption': { en: caption, de: null } } },
      { session },
    )
    expect(queue).not.toHaveBeenCalled()
  })

  it('leaves bilingual captions, empty captions and other blocks alone', async () => {
    const { pages, queue } = await run('up', [
      {
        _id: 'page-1',
        sections: [
          { blockType: 'ResumeAboutMeBlock', caption: { en: caption, de: caption } },
          { blockType: 'ResumeAboutMeBlock', caption: null },
          { blockType: 'ResumeContactBlock', caption },
        ],
      },
      { _id: 'page-2' },
    ])

    expect(pages.updateOne).not.toHaveBeenCalled()
    expect(queue).not.toHaveBeenCalled()
  })

  it('goes back to the English side on down', async () => {
    const { pages } = await run('down', [
      {
        _id: 'page-1',
        sections: [{ blockType: 'ResumeAboutMeBlock', caption: { en: caption, de: null } }],
      },
    ])

    expect(pages.updateOne).toHaveBeenCalledWith(
      { _id: 'page-1' },
      { $set: { 'sections.0.caption': caption } },
      { session },
    )
  })
})
