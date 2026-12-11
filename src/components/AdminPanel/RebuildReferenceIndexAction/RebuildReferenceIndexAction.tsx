'use client'

import { useCallback } from 'react'
import { ConfirmationModal, PopupList, toast, useModal } from '@payloadcms/ui'

import { enqueueRebuildReferenceIndexAction } from '@/lib/actions/enqueueDocumentTasks'
import { extractErrorMessage } from '@/lib/extractErrorMessage'

const MODAL_SLUG = 'rebuild-reference-index-modal'

/** Queues `rebuildReferenceIndex` from the Document References list menu. */
export const RebuildReferenceIndexAction = () => {
  const { openModal } = useModal()

  const enqueue = useCallback(async () => {
    try {
      const { jobId } = await enqueueRebuildReferenceIndexAction()

      toast.success('Rebuild reference index: queued', {
        description: `Job ${jobId}. Progress and result are in Payload Jobs.`,
      })
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }, [])

  return (
    <>
      <PopupList.Button onClick={() => openModal(MODAL_SLUG)}>
        Rebuild reference index…
      </PopupList.Button>
      <ConfirmationModal
        modalSlug={MODAL_SLUG}
        heading="Rebuild reference index?"
        body="Rewrites the rows of every document and global from its newest version and deletes the rows of documents that no longer exist. The delete guard and the media credits read this table."
        confirmLabel="Run"
        cancelLabel="Cancel"
        onConfirm={enqueue}
      />
    </>
  )
}
