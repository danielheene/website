type DraftStatusDoc = {
  _status?: 'draft' | 'published' | null
}

/**
 * Whether a save only touched an unpublished draft, and therefore leaves the
 * published document (what every consumer reads via `draft: false`) exactly as
 * it was.
 *
 * Saving a draft over a published document is the case that still counts as a
 * change: unpublishing removes the document from every published read, so the
 * published data genuinely moved and downstream work must still run.
 */
export const isUnpublishedDraftSave = (
  doc: DraftStatusDoc,
  previousDoc?: DraftStatusDoc | null,
): boolean =>
  '_status' in doc && doc._status !== 'published' && previousDoc?._status !== 'published'
