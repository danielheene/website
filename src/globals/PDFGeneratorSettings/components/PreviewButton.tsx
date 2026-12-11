import { requireSession } from '@/lib/actions/requireSession'

import PreviewButtonClient from './PreviewButton.client'

const PreviewButton = async () => {
  const getPreviewPathBase = async () => {
    'use server'

    // the returned URL carries PREVIEW_SECRET
    await requireSession()

    return `/api/preview-resume?secret=${encodeURIComponent(process.env.PREVIEW_SECRET ?? '')}`
  }

  return <PreviewButtonClient getPreviewPathBase={getPreviewPathBase} />
}

export default PreviewButton
