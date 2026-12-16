import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'

import { describe, expect, it, vi } from 'vitest'

import { down, up } from '../00000012_sidebar_blocks'

const session = { id: 'session' }
const link = { link: { linkType: 'custom', url: 'https://example.com', text: 'Example' } }
const menuBlock = { id: 'menu-row', blockType: 'SidebarNavMenuBlock', menu: 'menu-1' }

const collection = (docs: unknown[]) => ({
  find: vi.fn(() => ({ toArray: () => Promise.resolve(docs) })),
  updateOne: vi.fn(),
})

const run = async (
  direction: 'up' | 'down',
  { pages = [], posts = [], postVersions = [] }: Record<string, unknown[]> = {},
) => {
  const stubs = {
    pages: collection(pages),
    posts: collection(posts),
    pageVersions: collection([]),
    postVersions: collection(postVersions),
  }

  const args = {
    payload: {
      db: {
        collections: {
          pages: { collection: stubs.pages },
          posts: { collection: stubs.posts },
        },
        versions: {
          pages: { collection: stubs.pageVersions },
          posts: { collection: stubs.postVersions },
        },
      },
      logger: { info: vi.fn() },
    },
    session,
  }

  // SAFETY: the migration only uses the members stubbed above
  await (direction === 'up'
    ? up(args as unknown as MigrateUpArgs)
    : down(args as unknown as MigrateDownArgs))

  return stubs
}

describe('00000012_sidebar_blocks', () => {
  it('moves links into a Links block titled "Links"', async () => {
    const { pages } = await run('up', { pages: [{ _id: 'page-1', links: [link] }] })

    expect(pages.updateOne).toHaveBeenCalledWith(
      { _id: 'page-1' },
      {
        $unset: { links: '' },
        $set: {
          sidebar: [
            {
              id: expect.stringMatching(/^[0-9a-f]{24}$/),
              blockType: 'SidebarLinksBlock',
              title: 'Links',
              links: [link],
            },
          ],
        },
      },
      { session },
    )
  })

  it('drops an empty links field without adding a block', async () => {
    const { posts } = await run('up', { posts: [{ _id: 'post-1', links: [] }] })

    expect(posts.updateOne).toHaveBeenCalledWith(
      { _id: 'post-1' },
      { $unset: { links: '' } },
      { session },
    )
  })

  it('reshapes versions under `version.`', async () => {
    const { postVersions } = await run('up', {
      postVersions: [{ _id: 'v-1', version: { links: [link] } }],
    })

    expect(postVersions.updateOne).toHaveBeenCalledWith(
      { _id: 'v-1' },
      expect.objectContaining({
        $unset: { 'version.links': '' },
        $set: { 'version.sidebar': [expect.objectContaining({ links: [link] })] },
      }),
      { session },
    )
  })

  it('leaves documents without links alone', async () => {
    const { pages } = await run('up', { pages: [{ _id: 'page-1', sidebar: [menuBlock] }] })

    expect(pages.updateOne).not.toHaveBeenCalled()
  })

  it('moves the Links blocks back into links and drops nav menu blocks on down', async () => {
    const { pages } = await run('down', {
      pages: [
        {
          _id: 'page-1',
          sidebar: [
            { id: 'a', blockType: 'SidebarLinksBlock', title: 'Links', links: [link] },
            menuBlock,
            { id: 'b', blockType: 'SidebarLinksBlock', title: 'More', links: [link] },
          ],
        },
      ],
    })

    expect(pages.updateOne).toHaveBeenCalledWith(
      { _id: 'page-1' },
      { $unset: { sidebar: '' }, $set: { links: [link, link] } },
      { session },
    )
  })
})
