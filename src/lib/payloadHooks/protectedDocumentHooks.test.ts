import { describe, expect, it, vi } from 'vitest'

import { CollectionSlug } from '@/types/collections'

import { protectedDocumentHooks } from './protectedDocumentHooks'

const { beforeChange, beforeDelete } = protectedDocumentHooks(CollectionSlug.Pages)

const change = (args: {
  data: Record<string, unknown>
  operation?: string
  originalDoc?: Record<string, unknown>
}) => beforeChange({ operation: 'update', ...args } as never)

const remove = (doc: Record<string, unknown> | null) => {
  const findByID = vi.fn().mockResolvedValue(doc)

  return {
    findByID,
    result: beforeDelete({
      id: 'page-1',
      req: {
        payload: {
          findByID,
        },
      },
    } as never),
  }
}

describe('protectedDocumentHooks', () => {
  describe('beforeChange', () => {
    it('refuses to trash a protected document', () => {
      expect(() =>
        change({
          data: {
            deletedAt: '2026-12-12T00:00:00.000Z',
          },
          originalDoc: {
            id: 'page-1',
            protected: true,
          },
        }),
      ).toThrow('protected')
    })

    it('lets a protected document be edited', () => {
      const data = {
        title: 'Resume',
      }

      expect(
        change({
          data,
          originalDoc: {
            id: 'page-1',
            protected: true,
          },
        }),
      ).toBe(data)
    })

    it('lets a protected document be restored from the trash', () => {
      const data = {
        deletedAt: null,
      }

      expect(
        change({
          data,
          originalDoc: {
            id: 'page-1',
            protected: true,
          },
        }),
      ).toBe(data)
    })

    it('lets an unprotected document be trashed', () => {
      const data = {
        deletedAt: '2026-12-12T00:00:00.000Z',
      }

      expect(
        change({
          data,
          originalDoc: {
            id: 'page-1',
            protected: false,
          },
        }),
      ).toBe(data)
    })
  })

  describe('beforeDelete', () => {
    it('refuses to delete a protected document', async () => {
      await expect(
        remove({
          id: 'page-1',
          protected: true,
        }).result,
      ).rejects.toThrow('protected')
    })

    it('lets an unprotected document be deleted', async () => {
      await expect(
        remove({
          id: 'page-1',
          protected: false,
        }).result,
      ).resolves.toBeUndefined()
    })

    it('looks the document up in the trash and as a draft, within the request', async () => {
      const { findByID } = remove(null)

      expect(findByID).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: CollectionSlug.Pages,
          id: 'page-1',
          draft: true,
          trash: true,
          disableErrors: true,
        }),
      )
    })
  })
})
