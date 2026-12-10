'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, PopupList, toast, useModal } from '@payloadcms/ui'

import { useServerSentEvents } from '@/components/hooks/use-server-sent-events'
import { enqueueGenerateResumeDocumentNowAction } from '@/lib/actions/enqueueGenerateResumeDocument'
import { extractErrorMessage } from '@/lib/extractErrorMessage'
import type { ResumeGenerateProgress } from '@/lib/sse/channels'
import { resumeGenerateChannel } from '@/lib/sse/channels'

import { ENQUEUE_GENERATE_MODAL_SLUG, EnqueueGenerateModal } from './EnqueueGenerateModal'

/**
 * Generate (and Generate Now in its menu) queues a résumé generation that starts right away and
 * follows its progress over SSE; Enqueue Generate opens a dialog that schedules one with its own
 * timing and retries. The worker picks a job up on its next poll, after the subscription is open,
 * so no message is missed. A failed attempt doesn't end the subscription: Payload retries the job
 * while attempts remain, and those attempts publish to the same channel.
 */
const GenerateButton = () => {
  const router = useRouter()
  const { openModal } = useModal()
  const [jobId, setJobId] = useState<string | null>(null)

  const handleClick = useCallback(async () => {
    try {
      const { jobId: newJobId } = await enqueueGenerateResumeDocumentNowAction()

      setJobId(newJobId)
      toast.loading('Generating resume', {
        id: newJobId,
        description: `Job ${newJobId} is waiting for the worker…`,
      })
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }, [])

  // an update keeps every option it doesn't set (sonner merges it into the toast), so each one
  // sets its own description
  const handleProgress = useCallback(
    (data: ResumeGenerateProgress) => {
      if (!jobId) return

      switch (data.status) {
        case 'progress':
          toast.loading('Generating resume', {
            id: jobId,
            description: data.step,
          })

          return
        case 'success':
          toast.success('Resume generated', {
            id: jobId,
            description: `Job ${jobId} finished.`,
          })
          setJobId(null)
          router.refresh()

          return
        case 'error':
          toast.error('Resume generation attempt failed, retrying while attempts remain', {
            id: jobId,
            description: data.message,
          })

          return
      }
    },
    [jobId, router],
  )

  useServerSentEvents<ResumeGenerateProgress>({
    channel: jobId ? resumeGenerateChannel(jobId) : '',
    enabled: Boolean(jobId),
    onMessage: handleProgress,
  })

  return (
    <>
      <Button
        type="button"
        onClick={() => void handleClick()}
        enableSubMenu
        SubMenuPopupContent={({ close }) => (
          <PopupList.ButtonGroup>
            <PopupList.Button
              onClick={() => {
                close()
                void handleClick()
              }}
            >
              Generate Now
            </PopupList.Button>
            <PopupList.Button
              onClick={() => {
                close()
                openModal(ENQUEUE_GENERATE_MODAL_SLUG)
              }}
            >
              Enqueue Generate…
            </PopupList.Button>
          </PopupList.ButtonGroup>
        )}
      >
        Generate
      </Button>
      <EnqueueGenerateModal />
    </>
  )
}

export default GenerateButton
