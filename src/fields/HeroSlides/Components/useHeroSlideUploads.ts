'use client'

import { useCallback, useState } from 'react'
import type { FormState } from 'payload'
import { toast } from '@payloadcms/ui'

import { extractErrorMessage } from '@/lib/extractErrorMessage'
import { importPixabayImage, importPixabayVideo } from '@/lib/pixabay/import'
import { importPhoto } from '@/lib/unsplash/importPhoto'
import { uploadHeroSlideMedia } from '@/lib/uploadHeroSlideMedia'
import type { MediaImage, MediaVideo } from '@/types/payload'

export interface HeroSlideRowMutators {
  /**
   * Inserts a new row with the given placeholder sub-field state at
   * `rowIndex` — matching Payload's own `addFieldRow`. The caller always
   * knows this index ahead of time (the current row count for "append at
   * the end", or an explicit insert-between position), so it is required
   * here rather than discovered after the fact.
   *
   * `subFieldState` is a flat `FormState` keyed by the row's own sub-field
   * names (`slideType`, `media`) — Payload's `addFieldRow`/`replaceFieldRow`
   * prefix these with the row's real path themselves.
   */
  addRow: (args: { rowIndex: number; subFieldState: FormState }) => void
  /** Replaces a row's sub-field state in place — used to swap the pending placeholder for the real media relation once the upload resolves. */
  replaceRow: (args: { rowIndex: number; subFieldState: FormState }) => void
  /** Removes a row — used to roll back a failed upload's placeholder. */
  removeRow: (args: { rowIndex: number }) => void
  setBackgroundProcessing: (processing: boolean) => void
  /** Records the resolved doc's preview data outside form state — see `useHeroSlideFieldEditor`'s `MediaThumbnailCache` doc comment for why form state alone can't be trusted to keep it. */
  cacheThumbnail: (doc: MediaImage | MediaVideo, kind: 'image' | 'video') => void
}

/** `insert` adds a placeholder row at `rowIndex`; `replace` keeps the existing row until the media resolves. */
export type HeroSlideInsertMode = 'insert' | 'replace'

const placeholderSubFieldState = (kind: 'image' | 'video'): FormState => ({
  slideType: {
    value: kind,
    initialValue: kind,
    valid: true,
  },
})

// `media.value` only needs to carry the id here — the real preview data
// lives in the caller's `MediaThumbnailCache` (populated via
// `mutators.cacheThumbnail` below), not in form state. See
// `useHeroSlideFieldEditor`'s doc comment for why: Payload's own debounced
// form-state sync overwrites any populated object placed here with a bare
// id anyway, within ~250ms of the row mutation.
const mediaRelationSubFieldState = (
  kind: 'image' | 'video',
  doc: MediaImage | MediaVideo,
): FormState => {
  const relationTo = kind === 'image' ? 'images' : 'videos'

  const value = {
    relationTo,
    value: doc.id,
  }

  return {
    slideType: {
      value: kind,
      initialValue: kind,
      valid: true,
    },
    media: {
      value,
      initialValue: value,
      valid: true,
    },
  }
}

/**
 * Orchestrates the optimistic background-insert flow shared by
 * `AddSlideMenu`'s upload, Unsplash and Pixabay actions:
 * insert a placeholder row immediately, block the document from being saved
 * mid-operation (`setBackgroundProcessing`, which Payload's own
 * Save/Publish button already respects), run the real upload/import in the
 * background, then swap the placeholder for the real media relation — or
 * remove the row and surface a toast if it fails.
 *
 * Row mutation itself (`addRow`/`replaceRow`/`removeRow`) is dependency-
 * injected rather than called via `useForm()` directly, so this hook is
 * testable without a full Payload form context and so the array-editor
 * component that owns the real `addFieldRow`/`replaceFieldRow`/`removeFieldRow`
 * calls stays the single source of truth for the array's `path`/`schemaPath`.
 */
export const useHeroSlideUploads = (mutators: HeroSlideRowMutators) => {
  const [importingId, setImportingId] = useState<string | null>(null)
  const [pendingRowIndex, setPendingRowIndex] = useState<number | null>(null)

  /**
   * Shared by the upload and import actions: runs an async op that resolves to the new media doc
   * (or rejects). In `insert` mode a `kind`-typed placeholder row is added first and removed on
   * failure; in `replace` mode the existing row stays (marked pending) and is only swapped on
   * success, so a failed replace leaves the slide as it was.
   */
  const runBackgroundInsert = useCallback(
    async (
      kind: 'image' | 'video',
      rowIndex: number,
      mode: HeroSlideInsertMode,
      run: () => Promise<MediaImage | MediaVideo>,
    ) => {
      const placeholderId = `pending-${kind}-${Date.now()}`
      setImportingId(placeholderId)
      setPendingRowIndex(rowIndex)
      mutators.setBackgroundProcessing(true)

      if (mode === 'insert') {
        mutators.addRow({
          rowIndex,
          subFieldState: placeholderSubFieldState(kind),
        })
      }

      try {
        const doc = await run()

        mutators.cacheThumbnail(doc, kind)
        mutators.replaceRow({
          rowIndex,
          subFieldState: mediaRelationSubFieldState(kind, doc),
        })
      } catch (error) {
        if (mode === 'insert') {
          mutators.removeRow({
            rowIndex,
          })
        }

        toast.error(extractErrorMessage(error))
      } finally {
        setImportingId(null)
        setPendingRowIndex(null)
        mutators.setBackgroundProcessing(false)
      }
    },
    [mutators],
  )

  const uploadFile = useCallback(
    (kind: 'image' | 'video', file: File, rowIndex: number, mode: HeroSlideInsertMode = 'insert') =>
      runBackgroundInsert(kind, rowIndex, mode, async () => {
        const formData = new FormData()
        formData.set('file', file)
        formData.set('kind', kind)

        const { doc } = await uploadHeroSlideMedia(formData)

        return doc
      }),
    [runBackgroundInsert],
  )

  const importUnsplashPhoto = useCallback(
    (photoId: string, rowIndex: number, mode: HeroSlideInsertMode = 'insert') =>
      runBackgroundInsert('image', rowIndex, mode, async () => {
        const { id, url, alt, blurDataURL } = await importPhoto({
          photoId,
        })

        // `importPhoto` returns a flat shape (id/url/alt/blurDataURL), not a
        // full `MediaImage` doc — build just enough of one for
        // `resolveSlideThumbnail` to render this slide's preview.
        // SAFETY: resolveSlideThumbnail reads only id, url, alt and blurDataURL
        return {
          id,
          url: url ?? undefined,
          alt: alt ?? undefined,
          blurDataURL: blurDataURL ?? undefined,
        } as MediaImage
      }),
    [runBackgroundInsert],
  )

  const importPixabayMedia = useCallback(
    (kind: 'image' | 'video', id: string, rowIndex: number, mode: HeroSlideInsertMode = 'insert') =>
      runBackgroundInsert(kind, rowIndex, mode, async () => {
        const doc =
          kind === 'image' ? await importPixabayImage({ id }) : await importPixabayVideo({ id })

        // a flat `{ id, url }`: video thumbnails don't exist yet, their job runs after the import
        // SAFETY: resolveSlideThumbnail reads only id and url, plus thumbnails when present
        return { id: doc.id, url: doc.url ?? undefined } as MediaImage | MediaVideo
      }),
    [runBackgroundInsert],
  )

  return {
    importingId,
    pendingRowIndex,
    uploadFile,
    importUnsplashPhoto,
    importPixabayMedia,
  }
}
